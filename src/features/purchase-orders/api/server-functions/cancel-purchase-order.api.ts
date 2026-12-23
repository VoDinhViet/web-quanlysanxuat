import { createServerFn } from '@tanstack/react-start';

import { cancelPurchaseOrderSchema } from '@/features/purchase-orders/schemas/cancel-purchase-order.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCancelPurchaseOrderErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'purchase_order.error.not_found':
      return 'Không tìm thấy đơn đặt hàng NCC.';
    case 'purchase_order.error.invalid_status_transition':
      return 'Đơn đặt hàng NCC đã bị huỷ.';
    case 'purchase_order.error.has_posted_receipts':
      return 'Đã có phiếu nhập kho ghi nhận cho đơn này, không thể huỷ.';
    case 'purchase_order.error.has_unposted_receipts':
      return 'Đơn này còn phiếu nhập kho đã xác nhận nhưng chưa ghi sổ. Hãy huỷ hoặc ghi sổ phiếu đó trước.';
    case 'purchase_quotation.error.order_already_placed':
      return 'Báo giá còn đơn đặt hàng khác đã đặt. Hãy huỷ các đơn đó trước khi mở lại báo giá.';
    case 'payment_request.error.already_paid':
      return 'Yêu cầu thanh toán của đơn đặt hàng NCC này đã thanh toán, không thể huỷ.';
    case 'payment_request.error.pending_approval':
      return 'Đơn này nằm trong yêu cầu thanh toán chờ duyệt cùng đơn khác. Hãy chờ kế toán xử lý hoặc từ chối.';
    case 'payment_request.error.requested_amount_negative':
      return 'Huỷ đơn làm số đề nghị thanh toán âm. Giảm khoản giảm trừ của yêu cầu thanh toán trước.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền huỷ đơn đặt hàng NCC này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const cancelPurchaseOrder = createServerFn({ method: 'POST' })
  .validator(cancelPurchaseOrderSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(`/api/purchase-orders/${data.purchaseOrderId}/cancel`, {
        reason: data.reason,
        reopenQuotation: data.reopenQuotation,
      });
    } catch (error) {
      logHttpError(error, 'cancelPurchaseOrder');

      throw new Error(resolveCancelPurchaseOrderErrorMessage(error));
    }
  });
