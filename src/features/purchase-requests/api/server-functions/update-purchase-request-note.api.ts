import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdatePurchaseRequestNoteErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'purchase_request.error.not_found':
      return 'Không tìm thấy đề xuất mua hàng.';
    case 'purchase_request.error.archived':
      return 'Đề xuất này đã được lưu trữ. Bỏ lưu trữ để tiếp tục thao tác.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền sửa đề xuất mua hàng này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const updatePurchaseRequestNote = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      purchaseRequestId: z.uuid(),
      note: z.string().trim().max(1000).nullable(),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.patch(
        `/api/purchase-requests/${data.purchaseRequestId}/note`,
        { note: data.note },
      );
    } catch (error) {
      logHttpError(error, 'updatePurchaseRequestNote');

      throw new Error(resolveUpdatePurchaseRequestNoteErrorMessage(error));
    }
  });
