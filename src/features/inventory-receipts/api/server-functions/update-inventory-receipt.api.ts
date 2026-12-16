import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { RECEIPT_DATE_OUT_OF_RANGE_MESSAGE } from '@/features/inventory-receipts/constants/receipt-date';
import { updateInventoryReceiptSchema } from '@/features/inventory-receipts/schemas/update-inventory-receipt.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateInventoryReceiptErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'inventory_document.error.not_found':
      return 'Không tìm thấy phiếu nhập kho.';
    case 'inventory_document.error.invalid_status_transition':
      return 'Phiếu không còn ở trạng thái Nháp — không thể sửa.';
    case 'inventory_document.error.item_not_found':
      return 'Một vật tư trong phiếu không tồn tại.';
    case 'inventory_document.error.invalid_reference':
      return 'Nhà cung cấp/khách hàng/đề xuất mua/LSX tham chiếu không tồn tại.';
    case 'inventory_receipt.error.supplier_customer_exclusive':
      return 'Chỉ được chọn một trong hai: Nhà cung cấp hoặc Khách hàng.';
    case 'purchase_order.error.not_found':
      return 'Đơn đặt hàng NCC không tồn tại.';
    case 'purchase_order.error.not_ordered':
      return 'Đơn đặt hàng NCC chưa ở trạng thái đã đặt hàng (ORDERED).';
    case 'purchase_order_item.error.not_found':
      return 'Dòng đơn đặt hàng NCC không tồn tại.';
    case 'inventory_receipt.error.purchase_orders_supplier_mismatch':
      return 'Các PO trong một phiếu phải cùng nhà cung cấp.';
    case 'inventory_receipt.error.receipt_date_out_of_range':
      return `${RECEIPT_DATE_OUT_OF_RANGE_MESSAGE}.`;
    case 'purchase_order_item.error.received_quantity_exceeded':
      return 'SL nhận vượt quá SL còn lại của dòng đơn đặt hàng NCC. Vui lòng tải lại trang và kiểm tra lại số lượng.';
    case 'inventory_receipt.error.other_reason_required':
      return 'Vui lòng nhập lý do nhập kho.';
    case 'inventory_receipt.error.other_no_partner':
      return 'Phiếu nhập từ khác không được gắn PO, nhà cung cấp, khách hàng hay Job.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền sửa phiếu nhập kho này.';
    case 'inventory_receipt.error.supplier_mismatch':
      return 'Đơn đặt hàng không thuộc nhà cung cấp của phiếu nhập.';
    case 'inventory_receipt.error.item_mismatch':
      return 'Vật tư của dòng không khớp vật tư của dòng đơn đặt hàng NCC.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Chỉ hợp lệ khi phiếu còn DRAFT — xem UpdateInventoryReceiptForm.tsx. Không trả về entity
// vừa sửa — nơi gọi tự invalidate rồi đọc lại qua query cache.
export const updateInventoryReceipt = createServerFn({ method: 'POST' })
  .validator(updateInventoryReceiptSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { receiptId, ...body } = data;
      await http.patch(`/api/inventory-receipts/${receiptId}`, body);
    } catch (error) {
      logHttpError(error, 'updateInventoryReceipt');

      throw new Error(resolveUpdateInventoryReceiptErrorMessage(error));
    }
  });
