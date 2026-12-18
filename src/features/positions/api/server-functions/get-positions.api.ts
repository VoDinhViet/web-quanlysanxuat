import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { Position } from '@/lib/types/position.type';

const getPositionsSchema = z.object({
  departmentId: z.uuid(),
});

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export const getPositions = createServerFn({ method: 'GET' })
  .validator(getPositionsSchema)
  .handler(async ({ data }): Promise<Position[]> => {
    try {
      const response = await http.get<PaginatedResponse<Position>>(
        '/api/positions',
        { params: { limit: 100, departmentId: data.departmentId } },
      );

      return response.data.data;
    } catch (error) {
      logHttpError(error, 'getPositions');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  });
