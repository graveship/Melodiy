// Vitest setup file (setupFiles in vitest.config.ts): runs before every test file in this package.
import { HttpResponse } from 'msw';
import { HttpNetworkFrame } from 'msw/experimental';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { worker } from './worker';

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
        // defaults.error() only logs, and a normal return passes the request through to the
        // Vitest server; throwing a Response makes MSW answer with it, here a network error.
        throw HttpResponse.error();
      }
    }
  });
});

afterEach(() => worker.resetHandlers());

afterAll(() => worker.stop());
