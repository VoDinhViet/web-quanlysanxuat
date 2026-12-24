import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { Item } from '@/lib/types/item.type';
import { ItemStatus } from '@/lib/types/item.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

const getItemsSchema = z.object({
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  q: optional(z.string().trim()),
  partnerId: z.string().trim().min(1).optional(),
  status: z.enum(ItemStatus).optional(),
  order: z.enum(['ASC', 'DESC']).optional(),
});

function resolveGetItemsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền truy cập danh sách sản phẩm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getItems = createServerFn({ method: 'GET' })
  .validator(getItemsSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<Item>> => {
    try {
      const response = await http.get<PaginatedResponse<Item>>('/api/items', {
        params: { ...data, type: 'FG' },
      });

      return response.data;
    } catch (error) {
      logHttpError(error, 'getItems');

      throw new Error(resolveGetItemsErrorMessage(error));
    }
  });
