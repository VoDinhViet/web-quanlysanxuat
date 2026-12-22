import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCloseErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'purchase_order.error.has_unposted_receipts':
      return 'còn phiếu nhập kho chưa ghi sổ';
    case 'purchase_order.error.nothing_to_close':
      return 'đơn đã nhận đủ';
    case 'auth.error.forbidden':
      return 'bạn không có quyền đóng sớm';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Early close right after a receipt is posted — see ClosePurchaseOrdersField.tsx.
export const closeReceivedPurchaseOrder = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      purchaseOrderId: z.uuid(),
      reason: z.string().trim().min(1).max(1000),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(`/api/purchase-orders/${data.purchaseOrderId}/close`, {
        reason: data.reason,
      });
    } catch (error) {
      logHttpError(error, 'closeReceivedPurchaseOrder');

      throw new Error(resolveCloseErrorMessage(error));
    }
  });
