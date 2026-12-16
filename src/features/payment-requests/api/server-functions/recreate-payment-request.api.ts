import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveRecreatePaymentRequestErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'payment_request.error.not_found':
      return 'Không tìm thấy yêu cầu thanh toán.';
    case 'payment_request.error.invalid_status_transition':
      return 'Yêu cầu thanh toán đã đổi trạng thái. Vui lòng tải lại trang.';
    case 'payment_request.error.purchase_order_not_eligible':
      return 'Chỉ tạo lại được khi đơn đặt hàng NCC còn hiệu lực và đã nhận đủ hàng.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền tạo lại yêu cầu thanh toán.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// CANCELLED → DRAFT, keeps the document code — see PaymentRequestDetailActions.tsx.
export const recreatePaymentRequest = createServerFn({ method: 'POST' })
  .validator(z.object({ paymentRequestId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(
        `/api/payment-requests/${data.paymentRequestId}/recreate`,
        {},
      );
    } catch (error) {
      logHttpError(error, 'recreatePaymentRequest');

      throw new Error(resolveRecreatePaymentRequestErrorMessage(error));
    }
  });
