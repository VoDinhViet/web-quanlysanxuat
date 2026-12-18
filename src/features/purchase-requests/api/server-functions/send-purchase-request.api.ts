import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveSendPurchaseRequestErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'purchase_request.error.not_found':
      return 'Không tìm thấy đề xuất mua hàng.';
    case 'purchase_request.error.archived':
      return 'Đề xuất này đã được lưu trữ. Bỏ lưu trữ để tiếp tục thao tác.';
    case 'purchase_request.error.not_editable':
      return 'Đề xuất không còn ở trạng thái Nháp. Vui lòng tải lại trang.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền gửi duyệt đề xuất này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const sendPurchaseRequest = createServerFn({ method: 'POST' })
  .validator(z.object({ purchaseRequestId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(`/api/purchase-requests/${data.purchaseRequestId}/send`);
    } catch (error) {
      logHttpError(error, 'sendPurchaseRequest');

      throw new Error(resolveSendPurchaseRequestErrorMessage(error));
    }
  });
