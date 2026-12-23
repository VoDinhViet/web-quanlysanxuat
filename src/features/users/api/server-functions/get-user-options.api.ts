import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { http, logHttpError } from '@/lib/http';
import type { UserRef } from '@/lib/types/user.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

const getUserOptionsSchema = z.object({
  q: optional(z.string().trim()),
});

export const getUserOptions = createServerFn({ method: 'GET' })
  .validator(getUserOptionsSchema)
  .handler(async ({ data }): Promise<UserRef[]> => {
    try {
      const response = await http.get<UserRef[]>('/api/users/options', {
        params: { q: data.q },
      });

      return response.data;
    } catch (error) {
      logHttpError(error, 'getUserOptions');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  });
