import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { receiptApiBasePaths } from '@/features/inventory-receipts/constants/receipt-api-base-paths';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveConfirmInventoryReceiptErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'inventory_document.error.not_found':
      return 'Không tìm thấy phiếu nhập kho.';
    case 'inventory_document.error.invalid_status_transition':
      return 'Phiếu đã đổi trạng thái. Vui lòng tải lại trang.';
    case 'inventory_document.error.no_items':
      return 'Phiếu chưa có dòng vật tư nào.';
    case 'inventory_receipt.error.missing_supplier_for_iqc':
      return 'Thiếu nhà cung cấp để tạo phiếu IQC — vui lòng chọn PO có NCC.';
    case 'inventory_receipt.error.oqc_not_completed':
      return 'SL nhập vượt phần đã qua OQC của Job (hoặc Job chưa có phiếu OQC / còn IQC chưa hoàn thành) — chưa thể nhập kho.';
    case 'inventory_receipt.error.job_planned_quantity_exceeded':
      return 'Tổng SL nhập kho của Job này vượt SL kế hoạch.';
    case 'inventory_receipt.error.final_oqc_missing':
      return 'Job chưa được QC thành phẩm (bước Lắp ráp) — chưa thể nhập kho.';
    case 'purchase_order_item.error.received_quantity_exceeded':
      return 'SL nhận vượt quá SL còn lại của dòng đơn đặt hàng NCC. Vui lòng tải lại trang và kiểm tra lại số lượng.';
    case 'purchase_order.error.not_ordered':
      return 'Đơn đặt hàng NCC đã bị huỷ hoặc không còn ở trạng thái đã đặt hàng.';
    case 'inventory_receipt.error.other_reason_required':
      return 'Vui lòng nhập lý do nhập kho.';
    case 'inventory_receipt.error.other_no_partner':
      return 'Phiếu nhập từ khác không được gắn PO, nhà cung cấp, khách hàng hay Job.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xác nhận phiếu nhập kho.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// DRAFT → PENDING_RECEIPT/PENDING_IQC — quyết định theo `requiresIqc` đã lưu trên phiếu (không
// truyền lên đây), sinh kèm phiếu IQC cho mỗi dòng nếu true. Gọi từ
// CreateInventoryReceiptPurchaseForm.tsx (ngay sau createInventoryReceipt khi chọn "Xác nhận" thay
// vì "Lưu nháp") và từ InventoryReceiptDetailActions.tsx (nút "Xác nhận" trên phiếu DRAFT có sẵn).
export const confirmInventoryReceipt = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      receiptId: z.uuid(),
      stockKind: z.enum(ReceiptStockKind),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(
        `${receiptApiBasePaths[data.stockKind]}/${data.receiptId}/confirm`,
        {},
      );
    } catch (error) {
      logHttpError(error, 'confirmInventoryReceipt');

      throw new Error(resolveConfirmInventoryReceiptErrorMessage(error));
    }
  });
