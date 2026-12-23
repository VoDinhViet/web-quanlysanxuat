import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { http, logHttpError } from '@/lib/http';
import type { AuthUserProfile } from '@/lib/types/login.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export const getCurrentProfile = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AuthUserProfile> => {
    setResponseHeader('Cache-Control', 'no-store');

    try {
      const response = await http.get<AuthUserProfile>('/api/users/me');

      return response.data;
    } catch (error) {
      logHttpError(error, 'getCurrentProfile');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  },
);
