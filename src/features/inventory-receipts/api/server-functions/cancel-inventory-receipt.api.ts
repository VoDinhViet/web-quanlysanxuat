import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { receiptApiBasePaths } from '@/features/inventory-receipts/constants/receipt-api-base-paths';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCancelInventoryReceiptErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'inventory_document.error.not_found':
      return 'Không tìm thấy phiếu nhập kho.';
    case 'inventory_document.error.invalid_status_transition':
      return 'Phiếu đã bị huỷ.';
    case 'inventory_document.error.insufficient_stock':
      return 'Không thể huỷ — vật tư đã nhập có phần đã bị tiêu đi, huỷ sẽ làm tồn xuống âm.';
    case 'inventory_receipt.error.posted_not_cancellable':
      return 'Phiếu đã nhập kho nên không thể hủy. Muốn đảo hàng đã nhập, hãy dùng phiếu trả NCC.';
    case 'inventory_receipt.error.production_receipt_not_cancellable':
      return 'Phiếu nhập thành phẩm sinh từ OQC không huỷ được. Đếm thiếu thì nhập số thực đếm khi xác nhận nhập kho.';
    case 'inventory_receipt.error.has_posted_supplier_returns':
      return 'Phiếu đã có phiếu trả NCC được ghi sổ nên không thể hủy.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền huỷ phiếu nhập kho này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const cancelInventoryReceipt = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      receiptId: z.uuid(),
      stockKind: z.enum(ReceiptStockKind),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(
        `${receiptApiBasePaths[data.stockKind]}/${data.receiptId}/cancel`,
        {},
      );
    } catch (error) {
      logHttpError(error, 'cancelInventoryReceipt');

      throw new Error(resolveCancelInventoryReceiptErrorMessage(error));
    }
  });
