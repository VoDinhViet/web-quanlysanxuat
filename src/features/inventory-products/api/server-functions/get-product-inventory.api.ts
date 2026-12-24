import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import { toEndOfDayUtcIso } from '@/lib/time';
import type { ProductInventoryItem } from '@/lib/types/inventory-product.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

const getProductInventorySchema = z
  .object({
    page: z.number().int().min(1).optional(),
    limit: z.number().int().min(1).optional(),
    q: optional(z.string().trim()),
    asOfDate: z.string().trim().min(1).optional(),
  })
  .transform(({ asOfDate, ...rest }) => ({
    ...rest,
    asOfDate: asOfDate ? toEndOfDayUtcIso(asOfDate) : undefined,
  }));

function resolveGetProductInventoryErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền truy cập danh sách tồn kho thành phẩm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getProductInventory = createServerFn({ method: 'GET' })
  .validator(getProductInventorySchema)
  .handler(
    async ({ data }): Promise<PaginatedResponse<ProductInventoryItem>> => {
      try {
        const response = await http.get<
          PaginatedResponse<ProductInventoryItem>
        >('/api/inventory-products', { params: data });

        return response.data;
      } catch (error) {
        logHttpError(error, 'getProductInventory');

        throw new Error(resolveGetProductInventoryErrorMessage(error));
      }
    },
  );
