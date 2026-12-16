import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { receiptApiBasePaths } from '@/features/inventory-receipts/constants/receipt-api-base-paths';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolvePostInventoryReceiptErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'inventory_document.error.not_found':
      return 'Không tìm thấy phiếu nhập kho.';
    case 'inventory_document.error.invalid_status_transition':
      return 'Phiếu đã đổi trạng thái. Vui lòng tải lại trang.';
    case 'inventory_document.error.insufficient_stock':
      return 'Không thể xác nhận — thao tác sẽ làm tồn một mặt hàng xuống âm.';
    case 'inventory_receipt.error.iqc_not_completed':
      return 'Còn phiếu IQC chưa hoàn tất — kiểm tra chất lượng xong mới nhập kho được.';
    case 'purchase_order.error.not_ordered':
      return 'Đơn đặt hàng NCC đã bị huỷ hoặc không còn ở trạng thái đã đặt hàng.';
    case 'inventory_receipt.error.other_reason_required':
      return 'Vui lòng nhập lý do nhập kho.';
    case 'inventory_receipt.error.other_no_partner':
      return 'Phiếu nhập từ khác không được gắn PO, nhà cung cấp, khách hàng hay Job.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xác nhận nhập kho.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// PENDING_RECEIPT/PENDING_IQC → POSTED — sinh bút toán + cập nhật tồn, sau đó phiếu bất biến.
// PENDING_IQC chỉ post được khi mọi phiếu IQC đã COMPLETED (E153 nếu chưa). Xem
// InventoryReceiptDetailActions.tsx.
export const postInventoryReceipt = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      receiptId: z.uuid(),
      stockKind: z.enum(ReceiptStockKind),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(
        `${receiptApiBasePaths[data.stockKind]}/${data.receiptId}/post`,
        {},
      );
    } catch (error) {
      logHttpError(error, 'postInventoryReceipt');

      throw new Error(resolvePostInventoryReceiptErrorMessage(error));
    }
  });
