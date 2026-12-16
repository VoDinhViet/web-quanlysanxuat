import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { toEndOfDayUtcIso } from '@/lib/time';
import type { SupplyInventoryItem } from '@/lib/types/inventory-supply.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetSupplyInventoryErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const getSupplyInventorySchema = z
  .object({
    page: z.number().int().min(1).optional(),
    limit: z.number().int().min(1).optional(),
    q: optional(z.string().trim()),
    supplierId: z.string().trim().min(1).optional(),
    itemCategoryId: z.string().trim().min(1).optional(),
    status: z.enum(['NORMAL', 'WARNING', 'SHORTAGE']).optional(),
    asOfDate: z.string().trim().min(1).optional(),
  })
  .transform(({ asOfDate, ...rest }) => ({
    ...rest,
    asOfDate: asOfDate ? toEndOfDayUtcIso(asOfDate) : undefined,
  }));

export const getSupplyInventory = createServerFn({ method: 'GET' })
  .validator(getSupplyInventorySchema)
  .handler(
    async ({ data }): Promise<PaginatedResponse<SupplyInventoryItem>> => {
      try {
        // `/api/inventory-supplies` chỉ trả SUPPLY (be-quanlysanxuat's InventorySuppliesService) —
        // không còn cần tự gửi `itemType` như route `/api/inventory` cũ.
        const response = await http.get<PaginatedResponse<SupplyInventoryItem>>(
          '/api/inventory-supplies',
          { params: data },
        );

        return response.data;
      } catch (error) {
        logHttpError(error, 'getSupplyInventory');

        throw new Error(resolveGetSupplyInventoryErrorMessage(error));
      }
    },
  );
