import { createServerFn } from '@tanstack/react-start';

import { usersSearchSchema } from '@/features/users/schemas/users-search.schema';
import { http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { UserListItem } from '@/lib/types/user.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export const getUsers = createServerFn({ method: 'GET' })
  .validator(usersSearchSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<UserListItem>> => {
    try {
      const response = await http.get<PaginatedResponse<UserListItem>>(
        '/api/users',
        {
          params: data,
        },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getUsers');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  });
