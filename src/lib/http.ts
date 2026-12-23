import type { AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import axios from 'axios';

import { refreshAccessToken } from '@/lib/access-token.server';
import { API_BASE_URL, HTTP_TIMEOUT_MS } from '@/lib/constants';
import { getAppSession, isSessionExpired } from '@/lib/session.server';

export type ApiErrorDetail = {
  property: string;
  code: string;
  message: string;
};

export type ApiErrorResponse = {
  timestamp: string;
  statusCode: number;
  error: string;
  errorCode: string;
  message: string;
  details?: ApiErrorDetail[];
};

export function createHttpClient(config: AxiosRequestConfig = {}) {
  return axios.create({
    baseURL: API_BASE_URL,
    timeout: HTTP_TIMEOUT_MS,
    withCredentials: true,
    headers: {
      Accept: 'application/json',
      ...config.headers,
    },
    ...config,
  });
}

export const http = createHttpClient();

http.interceptors.request.use(async (config) => {
  const session = await getAppSession();
  const { accessToken } = session;

  if (accessToken && !isSessionExpired(session)) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

const replayedRequests = new WeakSet<InternalAxiosRequestConfig>();

function isAuthEndpoint(url?: string): boolean {
  return url?.startsWith('/api/auth/') ?? false;
}

http.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error)) {
    throw error;
  }

  const config = error.config;

  if (
    error.response?.status !== 401 ||
    !config ||
    isAuthEndpoint(config.url) ||
    replayedRequests.has(config)
  ) {
    throw error;
  }

  replayedRequests.add(config);

  try {
    await refreshAccessToken();
  } catch (refreshError) {
    logHttpError(refreshError, 'refreshAccessToken');

    throw error;
  }

  return http.request(config);
});

export function getApiErrorCode(error: unknown): string | undefined {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return undefined;
  }

  return error.response?.data?.errorCode;
}

export function logHttpError(error: unknown, context: string) {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    console.error(`[API Error] ${context}`, error);
    return;
  }

  const apiError = error.response?.data;

  console.error(`[API Error] ${context}`, {
    code: error.code,
    errorCode: apiError?.errorCode,
    message: error.message,
    method: error.config?.method?.toUpperCase(),
    url: error.config?.url,
    baseURL: error.config?.baseURL,
    status: error.response?.status,
    statusText: error.response?.statusText,
    responseMessage: apiError?.message,
    details: apiError?.details,
  });
}
