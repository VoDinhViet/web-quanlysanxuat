import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { RECEIPT_DATE_OUT_OF_RANGE_MESSAGE } from '@/features/inventory-receipts/constants/receipt-date';
import { createInventoryReceiptSchema } from '@/features/inventory-receipts/schemas/create-inventory-receipt.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateInventoryReceiptErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'inventory_document.error.code_exists':
      return 'Mã phiếu nhập kho đã tồn tại.';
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
      return 'Bạn không có quyền tạo phiếu nhập kho.';
    case 'inventory_receipt.error.supplier_mismatch':
      return 'Đơn đặt hàng không thuộc nhà cung cấp của phiếu nhập.';
    case 'inventory_receipt.error.item_mismatch':
      return 'Vật tư của dòng không khớp vật tư của dòng đơn đặt hàng NCC.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Luôn tạo ở DRAFT, chưa đụng tồn kho — xem CreateInventoryReceiptForm.tsx. Trả về id và loại kho
// vừa tạo: các form cần cả hai để gọi confirmInventoryReceipt ngay sau đó khi người dùng chọn
// "Xác nhận" thay vì "Lưu nháp" (luôn MATERIAL).
export const createInventoryReceipt = createServerFn({ method: 'POST' })
  .validator(createInventoryReceiptSchema)
  .handler(
    async ({ data }): Promise<{ id: string; stockKind: ReceiptStockKind }> => {
      try {
        const response = await http.post<{
          id: string;
          stockKind: ReceiptStockKind;
        }>('/api/inventory-receipts', data);

        return { id: response.data.id, stockKind: response.data.stockKind };
      } catch (error) {
        logHttpError(error, 'createInventoryReceipt');

        throw new Error(resolveCreateInventoryReceiptErrorMessage(error));
      }
    },
  );
