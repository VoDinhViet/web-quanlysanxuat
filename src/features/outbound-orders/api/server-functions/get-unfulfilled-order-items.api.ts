import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { UnfulfilledOrderItem } from '@/lib/types/outbound-order.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetUnfulfilledOrderItemsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem danh sách PO/Job cần giao.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const getUnfulfilledOrderItemsSchema = z.object({
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  partnerId: z.uuid().optional(),
  poNo: z.string().optional(),
  jobCode: z.string().optional(),
  itemKeyword: z.string().optional(),
  deliverableOnly: z.boolean().optional(),
  excludeOutboundOrderId: z.uuid().optional(),
});

export const getUnfulfilledOrderItems = createServerFn({ method: 'GET' })
  .validator(getUnfulfilledOrderItemsSchema)
  .handler(
    async ({ data }): Promise<PaginatedResponse<UnfulfilledOrderItem>> => {
      try {
        const response = await http.get<
          PaginatedResponse<UnfulfilledOrderItem>
        >('/api/outbound-orders/unfulfilled-order-items', { params: data });

        return response.data;
      } catch (error) {
        logHttpError(error, 'getUnfulfilledOrderItems');

        throw new Error(resolveGetUnfulfilledOrderItemsErrorMessage(error));
      }
    },
  );
