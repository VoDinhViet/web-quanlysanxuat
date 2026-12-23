import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { ProductLedgerEntry } from '@/lib/types/product-ledger.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

const getProductLedgerSchema = z.object({
  itemId: z.uuid(),
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  startDate: optional(z.string().trim()),
  endDate: optional(z.string().trim()),
});

export const getProductLedger = createServerFn({ method: 'GET' })
  .validator(getProductLedgerSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<ProductLedgerEntry>> => {
    const { itemId, ...params } = data;
    try {
      const response = await http.get<PaginatedResponse<ProductLedgerEntry>>(
        `/api/inventory-products/${itemId}/ledger`,
        { params },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getProductLedger');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  });
