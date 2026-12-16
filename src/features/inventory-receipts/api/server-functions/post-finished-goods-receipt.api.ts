import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { emptyToUndefined } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolvePostFinishedGoodsReceiptErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'inventory_document.error.invalid_status_transition':
      return 'Phiếu đã đổi trạng thái. Vui lòng tải lại trang.';
    case 'inventory_document.error.item_not_found':
      return 'Một dòng trong phiếu không còn tồn tại. Vui lòng tải lại trang.';
    case 'inventory_receipt.error.actual_quantity_exceeds':
      return 'Số lượng thực đếm không được lớn hơn số lượng trên phiếu.';
    case 'inventory_receipt.error.shortage_note_required':
      return 'Nhập thiếu so với phiếu thì phải ghi lý do thiếu.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xác nhận nhập kho thành phẩm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const postFinishedGoodsReceiptSchema = z.object({
  receiptId: z.uuid(),
  lines: z.array(
    z.object({
      receiptItemId: z.uuid(),
      actualQuantity: z.number().positive('Số lượng thực đếm phải lớn hơn 0'),
      note: z
        .string()
        .trim()
        .max(500, 'Lý do thiếu tối đa 500 ký tự')
        .transform(emptyToUndefined),
    }),
  ),
});

// PENDING_RECEIPT → POSTED cho phiếu thành phẩm từ OQC. `lines` chỉ gồm các dòng kho đã sửa SL thực
// đếm; dòng không gửi mặc định nhận đủ SL trên phiếu. Thiếu thì BE ghi SL thực đếm vào phiếu và tự
// lập NCR cho phần thiếu. Xem PostFinishedGoodsReceiptDialog.tsx.
export const postFinishedGoodsReceipt = createServerFn({ method: 'POST' })
  .validator(postFinishedGoodsReceiptSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(`/api/finished-goods-receipts/${data.receiptId}/post`, {
        lines: data.lines,
      });
    } catch (error) {
      logHttpError(error, 'postFinishedGoodsReceipt');

      throw new Error(resolvePostFinishedGoodsReceiptErrorMessage(error));
    }
  });
