import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { BomSupply } from '@/lib/types/bom-item.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetBomSuppliesErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const getBomSuppliesSchema = z.object({
  itemId: z.uuid(),
  bomItemId: z.uuid(),
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  q: z.string().trim().min(1).optional(),
});

export const getBomSupplies = createServerFn({ method: 'GET' })
  .validator(getBomSuppliesSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<BomSupply>> => {
    try {
      const { itemId, bomItemId, ...params } = data;
      const response = await http.get<PaginatedResponse<BomSupply>>(
        `/api/items/${itemId}/bom/items/${bomItemId}/supplies`,
        { params },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getBomSupplies');

      throw new Error(resolveGetBomSuppliesErrorMessage(error));
    }
  });
