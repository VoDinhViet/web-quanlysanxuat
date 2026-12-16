import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE =
  'Đã có lỗi xảy ra khi cập nhật chi phí phát sinh.';

function resolveUpdateExtraCostErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'payment_request.error.not_found':
      return 'Không tìm thấy yêu cầu thanh toán.';
    case 'payment_request.error.invalid_status_transition':
      return 'Chỉ sửa được chi phí phát sinh khi yêu cầu thanh toán ở trạng thái nháp hoặc bị từ chối.';
    case 'payment_request.error.requested_amount_negative':
      return 'Số đề nghị thanh toán không được âm. Giảm số tiền giảm trừ.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền sửa chi phí phát sinh.';
    default:
      return error.response?.data.message || GENERIC_ERROR_MESSAGE;
  }
}

export const updatePaymentRequestExtraCost = createServerFn({
  method: 'POST',
})
  .validator(
    z.object({
      paymentRequestId: z.uuid(),
      extraCost: z.number().min(-1_000_000_000_000).max(1_000_000_000_000),
      extraCostNote: z.string().trim().max(1000).nullable(),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.patch(
        `/api/payment-requests/${data.paymentRequestId}/extra-cost`,
        {
          extraCost: data.extraCost,
          extraCostNote: data.extraCostNote,
        },
      );
    } catch (error) {
      logHttpError(error, 'updatePaymentRequestExtraCost');
      throw new Error(resolveUpdateExtraCostErrorMessage(error));
    }
  });
