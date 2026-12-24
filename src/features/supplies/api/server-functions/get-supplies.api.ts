import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import { ItemStatus } from '@/lib/types/item.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { Supply } from '@/lib/types/supply.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

const getSuppliesSchema = z.object({
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  q: optional(z.string().trim()),
  partnerId: z.string().trim().min(1).optional(),
  itemCategoryId: z.string().trim().min(1).optional(),
  status: z.enum(ItemStatus).optional(),
  withOnHand: z.boolean().optional(),
  order: z.enum(['ASC', 'DESC']).optional(),
});

function resolveGetSuppliesErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền truy cập danh sách vật tư.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getSupplies = createServerFn({ method: 'GET' })
  .validator(getSuppliesSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<Supply>> => {
    try {
      const response = await http.get<PaginatedResponse<Supply>>('/api/items', {
        params: { ...data, type: 'SUPPLY' },
      });

      return response.data;
    } catch (error) {
      logHttpError(error, 'getSupplies');

      throw new Error(resolveGetSuppliesErrorMessage(error));
    }
  });
