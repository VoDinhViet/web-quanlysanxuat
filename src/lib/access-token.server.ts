import axios from "axios"

import { API_BASE_URL, HTTP_TIMEOUT_MS } from "@/lib/constants"
import { decodeJwtExpiry } from "@/lib/jwt.server"
import { getAppSession, isSessionExpired } from "@/lib/session.server"

// Refresh this long before the access token actually lapses, so a token with
// only seconds left doesn't pass the guard and then 401 on the very next call.
const TOKEN_EXPIRY_SKEW_MS = 60_000

// Deliberately interceptor-free: the shared `http` client attaches an
// Authorization header to every request and retries 401s by calling back into
// this module. Refreshing through it would send a dead access token along with
// the refresh and could recurse.
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: HTTP_TIMEOUT_MS,
  headers: { Accept: "application/json" },
})

type RefreshResponse = {
  accessToken: string
  refreshToken: string
}

// In-flight refreshes keyed per session, NOT a single module-level promise:
// this module is a singleton for the whole server process, so one shared
// promise would hand user A's refreshed session to user B. Entries are removed
// as soon as they settle.
const inFlightRefreshes = new Map<string, Promise<void>>()

export function isAccessTokenExpired(tokenExpires?: number): boolean {
  return !tokenExpires || tokenExpires - TOKEN_EXPIRY_SKEW_MS <= Date.now()
}

async function requestRefresh(refreshToken: string): Promise<void> {
  let response
  try {
    response = await refreshClient.post<RefreshResponse>("/api/auth/refresh", {
      refreshToken,
    })
  } catch (error) {
    // The session is dead and must be dropped, otherwise the guard keeps trusting the cookie and
    // the user is stuck on error pages while `/login` bounces them back. Two cases:
    // - 403: the account is disabled or resigned.
    // - 401 with the cookie still holding the refresh token we just sent: the backend rejects it
    //   for good (blacklisted, signing key changed). If the cookie already holds a different
    //   token, a parallel request or tab rotated it first — a normal race, so the healthy session
    //   stays. Network/5xx errors may be transient and also keep the session.
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const staleSession = await getAppSession()

      if (
        status === 403 ||
        (status === 401 && staleSession.refreshToken === refreshToken)
      ) {
        staleSession.destroy()
      }
    }
    throw error
  }
  const refreshed = response.data
  const session = await getAppSession()

  session.accessToken = refreshed.accessToken
  session.refreshToken = refreshed.refreshToken
  session.tokenExpires = decodeJwtExpiry(refreshed.accessToken) ?? Date.now()
  await session.save()
}

/**
 * Swaps the stored refresh token for a fresh access/refresh pair and writes both
 * back to the session. Concurrent callers within one session share a single
 * request — the backend rotates and blacklists the old refresh token, so a
 * second parallel refresh would spend an already-revoked token and kill the
 * session. Throws when there is no refresh token or the backend rejects it.
 */
export async function refreshAccessToken(): Promise<void> {
  const session = await getAppSession()
  const { userId, refreshToken } = session

  if (!refreshToken || isSessionExpired(session)) {
    throw new Error("Phiên đăng nhập không hợp lệ.")
  }

  const sessionKey = userId ?? refreshToken
  const pending = inFlightRefreshes.get(sessionKey)

  if (pending) {
    return pending
  }

  const refresh = requestRefresh(refreshToken).finally(() => {
    inFlightRefreshes.delete(sessionKey)
  })

  inFlightRefreshes.set(sessionKey, refresh)

  return refresh
}
