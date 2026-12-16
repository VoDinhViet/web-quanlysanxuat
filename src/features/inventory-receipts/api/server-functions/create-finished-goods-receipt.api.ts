import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { RECEIPT_DATE_OUT_OF_RANGE_MESSAGE } from '@/features/inventory-receipts/constants/receipt-date';
import { createFinishedGoodsReceiptSchema } from '@/features/inventory-receipts/schemas/create-finished-goods-receipt.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateFinishedGoodsReceiptErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'inventory_document.error.item_not_found':
      return 'Một thành phẩm trong phiếu không tồn tại.';
    case 'inventory_receipt.error.item_type_mismatch':
      return 'Phiếu nhập thành phẩm chỉ được chứa thành phẩm, không trộn vật tư.';
    case 'inventory_receipt.error.other_reason_required':
      return 'Vui lòng nhập lý do nhập kho.';
    case 'inventory_receipt.error.receipt_date_out_of_range':
      return `${RECEIPT_DATE_OUT_OF_RANGE_MESSAGE}.`;
    case 'auth.error.forbidden':
      return 'Bạn không có quyền tạo phiếu nhập kho thành phẩm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Luôn tạo ở DRAFT, chưa đụng tồn kho. Trả về id và loại kho (luôn FINISHED_GOODS) cùng dạng
// createInventoryReceipt để useCreateInventoryReceipt gọi confirm ngay sau đó khi cần.
export const createFinishedGoodsReceipt = createServerFn({ method: 'POST' })
  .validator(createFinishedGoodsReceiptSchema)
  .handler(
    async ({ data }): Promise<{ id: string; stockKind: ReceiptStockKind }> => {
      try {
        const response = await http.post<{
          id: string;
          stockKind: ReceiptStockKind;
        }>('/api/finished-goods-receipts', data);

        return { id: response.data.id, stockKind: response.data.stockKind };
      } catch (error) {
        logHttpError(error, 'createFinishedGoodsReceipt');

        throw new Error(resolveCreateFinishedGoodsReceiptErrorMessage(error));
      }
    },
  );
