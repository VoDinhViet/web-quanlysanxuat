import { createServerFn } from '@tanstack/react-start';

import { correctReceiptItemSchema } from '@/features/inventory-receipts/schemas/correct-receipt-item.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCorrectReceiptItemErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'inventory_receipt.error.correction_not_allowed':
      return 'Không điều chỉnh được dòng này: phiếu phải là phiếu mua đã ghi sổ và đơn đặt hàng còn hiệu lực.';
    case 'inventory_receipt.error.corrected_quantity_out_of_range':
      return 'Số lượng không hợp lệ: không được nhỏ hơn số trả NCC (kể cả phiếu trả đang nháp) và không được làm đơn đặt hàng nhận vượt số đặt.';
    case 'inventory_receipt.error.receipt_line_pending_payment':
    case 'supplier_return.error.receipt_line_pending_payment':
      return 'Dòng này đang trong yêu cầu thanh toán chờ duyệt. Từ chối yêu cầu đó rồi mới điều chỉnh.';
    case 'inventory_document.error.insufficient_stock':
      return 'Tồn kho không đủ để giảm (hàng đã xuất dùng). Hãy kiểm kê trước.';
    case 'inventory_receipt.error.quotation_quantity_required':
      return 'Vui lòng nhập số lượng theo đơn vị báo giá.';
    case 'payment_request.error.requested_amount_negative':
      return 'Điều chỉnh sẽ làm số đề nghị của một yêu cầu thanh toán bị âm. Sửa yêu cầu đó trước.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền điều chỉnh số lượng nhập.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const correctReceiptItem = createServerFn({ method: 'POST' })
  .validator(correctReceiptItemSchema)
  .handler(async ({ data }): Promise<void> => {
    const { receiptId, itemId, ...body } = data;
    try {
      await http.post(
        `/api/inventory-receipts/${receiptId}/items/${itemId}/corrections`,
        body,
      );
    } catch (error) {
      logHttpError(error, 'correctReceiptItem');

      throw new Error(resolveCorrectReceiptItemErrorMessage(error));
    }
  });
