import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdatePurchaseRequestItemErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'purchase_request.error.not_found':
      return 'Không tìm thấy đề xuất mua hàng.';
    case 'purchase_request.error.archived':
      return 'Đề xuất này đã được lưu trữ. Bỏ lưu trữ để tiếp tục thao tác.';
    case 'purchase_request_item.error.not_found':
      return 'Không tìm thấy dòng vật tư này.';
    case 'purchase_request.error.not_editable':
      return 'Chỉ có thể sửa khi đề xuất đang ở trạng thái Nháp.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const updatePurchaseRequestItem = createServerFn({ method: 'POST' })
  .validator(
    z
      .object({
        purchaseRequestId: z.uuid(),
        purchaseRequestItemId: z.uuid(),
        quantity: z.number().positive().optional(),
        note: z.string().trim().min(1).max(500).nullable().optional(),
      })
      .refine(
        ({ quantity, note }) => quantity !== undefined || note !== undefined,
        'Không có thay đổi nào để lưu.',
      ),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.patch(
        `/api/purchase-requests/${data.purchaseRequestId}/items/${data.purchaseRequestItemId}`,
        { quantity: data.quantity, note: data.note },
      );
    } catch (error) {
      logHttpError(error, 'updatePurchaseRequestItem');

      throw new Error(resolveUpdatePurchaseRequestItemErrorMessage(error));
    }
  });
