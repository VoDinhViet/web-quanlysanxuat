import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';

import {
  isAccessTokenExpired,
  refreshAccessToken,
} from '@/lib/access-token.server';
import { logHttpError } from '@/lib/http';
import { getAppSession, isSessionExpired } from '@/lib/session.server';
import type { CurrentSession } from '@/lib/types/login.type';

export const getCurrentSession = createServerFn({ method: 'GET' }).handler(
  async (): Promise<CurrentSession> => {
    setResponseHeader('Cache-Control', 'no-store');

    let session = await getAppSession();

    if (isAccessTokenExpired(session.tokenExpires) && session.refreshToken) {
      try {
        await refreshAccessToken();
        session = await getAppSession();
      } catch (error) {
        logHttpError(error, 'getCurrentSession');
      }
    }

    const { userId, tokenExpires } = session;

    if (
      !userId ||
      !tokenExpires ||
      tokenExpires <= Date.now() ||
      isSessionExpired(session)
    ) {
      throw new Error('Phiên đăng nhập không hợp lệ.');
    }

    return { userId };
  },
);
