import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUnarchivePurchaseRequestErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'purchase_request.error.not_found':
      return 'Không tìm thấy đề xuất mua hàng.';
    case 'purchase_request.error.not_archived':
      return 'Đề xuất này chưa được lưu trữ. Vui lòng tải lại trang.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền bỏ lưu trữ đề xuất này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const unarchivePurchaseRequest = createServerFn({ method: 'POST' })
  .validator(z.object({ purchaseRequestId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(
        `/api/purchase-requests/${data.purchaseRequestId}/unarchive`,
      );
    } catch (error) {
      logHttpError(error, 'unarchivePurchaseRequest');

      throw new Error(resolveUnarchivePurchaseRequestErrorMessage(error));
    }
  });
