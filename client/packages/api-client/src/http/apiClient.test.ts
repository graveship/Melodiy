import { HttpResponse, http } from 'msw';
import { setupWorker } from 'msw/browser';
import { HttpNetworkFrame } from 'msw/experimental';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import type { AuthenticationResponse } from '#/generated/model/index.ts';
import { apiClient, queryClient, sessionQuery, setSession } from './apiClient';

const REFRESH_URL = '/api/auth/refresh_token';
const REFRESH_LOCK = 'melodiy:refresh-token';
const PROTECTED_URL = '/api/test';

const worker = setupWorker();

beforeAll(async () => {
  await worker.start({
    quiet: true,
    // Vitest loads the test modules over HTTP too: only API calls must have a handler.
    onUnhandledFrame({ frame, defaults }) {
      if (
        frame instanceof HttpNetworkFrame &&
        new URL(frame.data.request.url).pathname.startsWith('/api/')
      ) {
        defaults.error();
      }
    }
  });
});

afterEach(() => {
  worker.resetHandlers();
  queryClient.clear();
});

afterAll(() => worker.stop());

function session(userId: number, accessToken: string): AuthenticationResponse {
  return { user: { id: userId, username: `user-${userId}`, role: 0 }, accessToken };
}

/** Answers the refresh endpoint with `respond`, and counts the calls. */
function mockRefresh(respond: () => Response) {
  const calls = { count: 0 };
  worker.use(
    http.post(REFRESH_URL, () => {
      calls.count++;
      return respond();
    })
  );
  return calls;
}

/** A protected endpoint that accepts only `Bearer <acceptedToken>`, and records each Authorization header. */
function mockProtected(acceptedToken: string | null) {
  const headers: (string | null)[] = [];
  worker.use(
    http.get(PROTECTED_URL, ({ request }) => {
      const authorization = request.headers.get('Authorization');
      headers.push(authorization);
      return authorization === `Bearer ${acceptedToken}`
        ? HttpResponse.json({ ok: true })
        : new HttpResponse(null, { status: 401 });
    })
  );
  return headers;
}

const getProtected = () => apiClient<{ ok: boolean }>({ url: PROTECTED_URL, method: 'GET' });

describe('sessionQuery', () => {
  test('resolves to null when the refresh cookie is rejected', async () => {
    // Arrange
    mockRefresh(() => new HttpResponse(null, { status: 401 }));

    // Act
    const result = await queryClient.fetchQuery(sessionQuery);

    // Assert
    expect(result).toBeNull();
  });

  test('rejects when the refresh fails for another reason', async () => {
    // Arrange
    mockRefresh(() => new HttpResponse(null, { status: 500 }));

    // Act
    const result = queryClient.fetchQuery(sessionQuery);

    // Assert
    await expect(result).rejects.toMatchObject({ response: { status: 500 } });
  });
});

describe('a 401 response', () => {
  test('refreshes the session once and retries with the new access token', async () => {
    // Arrange
    setSession(session(1, 'expired'));
    const refresh = mockRefresh(() => HttpResponse.json(session(1, 'fresh')));
    const headers = mockProtected('fresh');

    // Act
    const result = await getProtected();

    // Assert
    expect(result).toEqual({ ok: true });
    expect(headers).toEqual(['Bearer expired', 'Bearer fresh']);

    expect(refresh.count).toBe(1);
    expect(queryClient.getQueryData(sessionQuery.queryKey)?.accessToken).toBe('fresh');
  });

  test('is not retried a second time', async () => {
    // Arrange
    setSession(session(1, 'expired'));
    const refresh = mockRefresh(() => HttpResponse.json(session(1, 'fresh')));
    const headers = mockProtected(null);

    // Act
    const result = getProtected();

    // Assert
    await expect(result).rejects.toMatchObject({ response: { status: 401 } });
    expect(headers).toEqual(['Bearer expired', 'Bearer fresh']);

    expect(refresh.count).toBe(1);
  });

  test.each(['/api/auth/login', '/api/auth/register'])('from %s is not refreshed', async (url) => {
    // Arrange
    const refresh = mockRefresh(() => HttpResponse.json(session(1, 'fresh')));
    worker.use(http.post(url, () => new HttpResponse(null, { status: 401 })));

    // Act
    const result = apiClient({ url, method: 'POST', data: {} });

    // Assert
    await expect(result).rejects.toMatchObject({ response: { status: 401 } });

    expect(refresh.count).toBe(0);
  });

  test('from the refresh endpoint itself is not refreshed again', async () => {
    // Arrange
    const refresh = mockRefresh(() => new HttpResponse(null, { status: 401 }));

    // Act
    const result = apiClient({ url: REFRESH_URL, method: 'POST' });

    // Assert
    await expect(result).rejects.toMatchObject({ response: { status: 401 } });

    expect(refresh.count).toBe(1);
  });

  test('rethrows the original error when the refresh cookie is gone too', async () => {
    // Arrange
    setSession(session(1, 'expired'));
    const refresh = mockRefresh(() => new HttpResponse(null, { status: 401 }));
    const headers = mockProtected('fresh');

    // Act
    const result = getProtected();

    // Assert
    await expect(result).rejects.toMatchObject({
      response: { status: 401 },
      config: { url: PROTECTED_URL }
    });
    expect(headers).toEqual(['Bearer expired']);

    expect(refresh.count).toBe(1);
    expect(queryClient.getQueryData(sessionQuery.queryKey)).toBeNull();
  });

  test('is not retried when the refresh signs in a different user', async () => {
    // Arrange
    setSession(session(1, 'expired'));
    mockRefresh(() => HttpResponse.json(session(2, 'fresh')));
    const headers = mockProtected('fresh');

    // Act
    const result = getProtected();

    // Assert
    await expect(result).rejects.toMatchObject({
      response: { status: 401 },
      config: { url: PROTECTED_URL }
    });
    expect(headers).toEqual(['Bearer expired']);
  });

  test('from parallel requests shares one refresh', async () => {
    // Arrange
    setSession(session(1, 'expired'));
    const refresh = mockRefresh(() => HttpResponse.json(session(1, 'fresh')));
    mockProtected('fresh');

    // Act
    const results = await Promise.all([getProtected(), getProtected()]);

    // Assert
    expect(results).toEqual([{ ok: true }, { ok: true }]);

    expect(refresh.count).toBe(1);
  });
});

describe('the refresh lock', () => {
  test('holds the refresh back while another tab holds the lock', async () => {
    // Arrange
    setSession(session(1, 'expired'));
    const refresh = mockRefresh(() => HttpResponse.json(session(1, 'fresh')));
    mockProtected('fresh');
    let releaseLock = () => {};
    const otherTab = new Promise<void>((acquired) => {
      void navigator.locks.request(REFRESH_LOCK, () => {
        acquired();
        return new Promise<void>((release) => {
          releaseLock = release;
        });
      });
    });
    await otherTab;

    // Act
    const result = getProtected();
    await vi.waitFor(async () => {
      const { pending = [] } = await navigator.locks.query();
      expect(pending.map((lock) => lock.name)).toContain(REFRESH_LOCK);
    });
    const refreshesWhileLocked = refresh.count;
    releaseLock();

    // Assert
    expect(refreshesWhileLocked).toBe(0);

    await expect(result).resolves.toEqual({ ok: true });
    expect(refresh.count).toBe(1);
  });

  test('is released when the refresh fails on the network', async () => {
    // Arrange
    setSession(session(1, 'expired'));
    let refreshFails = true;
    mockRefresh(() =>
      refreshFails ? HttpResponse.error() : HttpResponse.json(session(1, 'fresh'))
    );
    mockProtected('fresh');

    // Act
    const failed = getProtected();
    await expect(failed).rejects.toBeDefined();
    refreshFails = false;
    const retried = getProtected();

    // Assert
    await expect(retried).resolves.toEqual({ ok: true });

    const { held = [] } = await navigator.locks.query();
    expect(held.map((lock) => lock.name)).not.toContain(REFRESH_LOCK);
  });
});
