import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { toEndOfDayUtcIso } from '@/lib/time';
import type { ProductInventoryItem } from '@/lib/types/inventory-product.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetProductInventoryErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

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

export const getProductInventory = createServerFn({ method: 'GET' })
  .validator(getProductInventorySchema)
  .handler(
    async ({ data }): Promise<PaginatedResponse<ProductInventoryItem>> => {
      try {
        // `/api/inventory-products` chỉ trả FG (be-quanlysanxuat's InventoryProductsService) —
        // không còn cần tự gửi `itemType` như route `/api/inventory` cũ.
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
