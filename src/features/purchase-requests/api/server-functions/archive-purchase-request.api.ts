import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { archivePurchaseRequestSchema } from '@/features/purchase-requests/schemas/archive-purchase-request.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveArchivePurchaseRequestErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'purchase_request.error.not_found':
      return 'Không tìm thấy đề xuất mua hàng.';
    case 'purchase_request.error.archived':
      return 'Đề xuất này đã được lưu trữ. Vui lòng tải lại trang.';
    case 'purchase_request.error.archive_status_invalid':
      return 'Đề xuất đang chờ duyệt, chưa lưu trữ được. Hãy duyệt hoặc từ chối trước.';
    case 'purchase_request.error.in_open_documents':
      return 'Đề xuất còn dòng trong báo giá hoặc đơn đặt hàng NCC đang mở. Vui lòng tải lại trang.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền lưu trữ đề xuất này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const archivePurchaseRequest = createServerFn({ method: 'POST' })
  .validator(archivePurchaseRequestSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(
        `/api/purchase-requests/${data.purchaseRequestId}/archive`,
        { reason: data.reason },
      );
    } catch (error) {
      logHttpError(error, 'archivePurchaseRequest');

      throw new Error(resolveArchivePurchaseRequestErrorMessage(error));
    }
  });
