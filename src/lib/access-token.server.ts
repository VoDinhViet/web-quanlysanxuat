import axios from 'axios';

import { API_BASE_URL, HTTP_TIMEOUT_MS } from '@/lib/constants';
import { decodeJwtExpiry } from '@/lib/jwt.server';
import { getAppSession, isSessionExpired } from '@/lib/session.server';

const TOKEN_EXPIRY_SKEW_MS = 60_000;

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: HTTP_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
});

type RefreshResponse = {
  accessToken: string;
  refreshToken: string;
};

const inFlightRefreshes = new Map<string, Promise<RefreshResponse>>();

export function isAccessTokenExpired(tokenExpires?: number): boolean {
  return !tokenExpires || tokenExpires - TOKEN_EXPIRY_SKEW_MS <= Date.now();
}

async function requestRefresh(refreshToken: string): Promise<RefreshResponse> {
  try {
    const response = await refreshClient.post<RefreshResponse>(
      '/api/auth/refresh',
      { refreshToken },
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const staleSession = await getAppSession();

      if (
        status === 403 ||
        (status === 401 && staleSession.refreshToken === refreshToken)
      ) {
        staleSession.destroy();
      }
    }
    throw error;
  }
}

export async function refreshAccessToken(): Promise<void> {
  const session = await getAppSession();
  const { refreshToken } = session;

  if (!refreshToken || isSessionExpired(session)) {
    throw new Error('Phiên đăng nhập không hợp lệ.');
  }

  let refresh = inFlightRefreshes.get(refreshToken);

  if (!refresh) {
    refresh = requestRefresh(refreshToken);
    inFlightRefreshes.set(refreshToken, refresh);
    void refresh.then(
      () => setTimeout(() => inFlightRefreshes.delete(refreshToken), 30_000),
      () => inFlightRefreshes.delete(refreshToken),
    );
  }

  const refreshed = await refresh;

  session.accessToken = refreshed.accessToken;
  session.refreshToken = refreshed.refreshToken;
  session.tokenExpires = decodeJwtExpiry(refreshed.accessToken) ?? Date.now();
  await session.save();
}
