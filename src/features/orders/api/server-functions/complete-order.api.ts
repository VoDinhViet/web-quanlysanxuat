import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { completeOrderSchema } from '@/features/orders/schemas/complete-order.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCompleteOrderErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'order.error.not_found':
      return 'Không tìm thấy đơn hàng.';
    case 'order.error.complete_status_invalid':
      return 'Chỉ hoàn thành được đơn đang thực hiện. Vui lòng tải lại trang.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền hoàn thành đơn hàng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// IN_PROGRESS → COMPLETED by hand, reason required (orders:update). The order also completes by
// itself once every line is delivered in full.
export const completeOrder = createServerFn({ method: 'POST' })
  .validator(completeOrderSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(`/api/orders/${data.orderId}/complete`, {
        reason: data.reason,
      });
    } catch (error) {
      logHttpError(error, 'completeOrder');

      throw new Error(resolveCompleteOrderErrorMessage(error));
    }
  });
