import { QueryClient, queryOptions } from '@tanstack/react-query';
import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
  isAxiosError
} from 'axios';
import type { AuthenticationResponse } from '#/generated/model/index.ts';

export const queryClient = new QueryClient();

// Relative URLs: the API is always same-origin (wwwroot in production, the Vite proxy in dev).
const axiosInstance = axios.create({ withCredentials: true });

/** One refresh exchange per browser at a time, so tabs never send the same rotating cookie twice. */
const REFRESH_LOCK = 'melodiy:refresh-token';
const REFRESH_TIMEOUT_MS = 10_000;

// Rotate refresh token once per browser.
function exchangeRefreshToken() {
  return navigator.locks.request(REFRESH_LOCK, () =>
    axiosInstance
      .post<AuthenticationResponse>('/api/auth/refresh_token', undefined, {
        timeout: REFRESH_TIMEOUT_MS
      })
      .then(({ data }) => data)
  );
}

/**
 * Stores the signed-in users access token in memory or set to null when no authentication is present.
 * On first page load we generate a new access token using the refresh token.
 */
export const sessionQuery = queryOptions({
  queryKey: ['session'],
  queryFn: () =>
    exchangeRefreshToken().catch((error: unknown) => {
      // 401: no valid refresh cookie, anything else is a real failure.
      if (getErrorStatus(error) === 401) return null;
      throw error;
    }),
  staleTime: Number.POSITIVE_INFINITY,
  retry: false
});

// Used to set token manually (sign in, sign up, sign out)
export function setSession(session: AuthenticationResponse | null) {
  queryClient.setQueryData(sessionQuery.queryKey, session);
}

type RetryConfig = AxiosRequestConfig & {
  _retried?: boolean;
  _sentAs?: AuthenticationResponse['user']['id'] | null;
};

// Uses tanstack query key (session) to set access token
axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig & RetryConfig) => {
  const session = queryClient.getQueryData(sessionQuery.queryKey);
  config._sentAs ??= session?.user.id ?? null;
  if (session?.accessToken) config.headers.Authorization = `Bearer ${session.accessToken}`;
  return config;
});

/** Requests where a 401 is valid and can not be refreshed. */
const NO_REFRESH = /\/api\/auth\/(login|register|refresh_token)$/;

// On requests where the JWT has expired we can refresh it and then retry the endpoint.
axiosInstance.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetryConfig | undefined;
  if (
    error.response?.status !== 401 ||
    !config ||
    config._retried ||
    NO_REFRESH.test(config.url ?? '')
  ) {
    throw error;
  }
  config._retried = true;
  const session = await queryClient.query({ ...sessionQuery, staleTime: 0 });
  if (!session) throw error; // the refresh cookie is gone too
  if (session.user.id !== config._sentAs) throw error;
  return axiosInstance(config);
});

/** The mutator Orval calls for every endpoint. */
export const apiClient = <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig
): Promise<T> => axiosInstance<T>({ ...config, ...options }).then(({ data }) => data);

// Orval looks for these names in the mutator file to type errors and request bodies.
export type ErrorType<Error> = AxiosError<Error>;
export type BodyType<Body> = Body;

/** The HTTP status of a failed API call, or undefined for network errors. */
export function getErrorStatus(error: unknown): number | undefined {
  return isAxiosError(error) ? error.response?.status : undefined;
}
