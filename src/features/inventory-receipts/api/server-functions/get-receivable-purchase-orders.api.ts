import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { ReceivablePurchaseOrder } from '@/lib/types/purchase-order.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetReceivablePurchaseOrdersErrorMessage(
  error: unknown,
): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem danh sách PO cần nhập.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getReceivablePurchaseOrders = createServerFn({ method: 'GET' })
  .validator(
    z.object({
      page: z.number(),
      limit: z.number(),
      q: z.string().optional(),
      supplyKeyword: z.string().optional(),
    }),
  )
  .handler(
    async ({ data }): Promise<PaginatedResponse<ReceivablePurchaseOrder>> => {
      try {
        const response = await http.get<
          PaginatedResponse<ReceivablePurchaseOrder>
        >('/api/inventory-receipts/receivable-purchase-orders', {
          params: data,
        });

        return response.data;
      } catch (error) {
        logHttpError(error, 'getReceivablePurchaseOrders');

        throw new Error(resolveGetReceivablePurchaseOrdersErrorMessage(error));
      }
    },
  );
