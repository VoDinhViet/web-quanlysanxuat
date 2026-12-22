import { getApiErrorCode } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

// Shared by the create / add / change / remove line server functions, which hit the same rules.
export function resolvePaymentRequestItemsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'payment_request.error.not_found':
      return 'Không tìm thấy yêu cầu thanh toán hoặc dòng cần sửa.';
    case 'payment_request.error.invalid_status_transition':
      return 'Yêu cầu thanh toán đã đổi trạng thái. Vui lòng tải lại trang.';
    case 'payment_request.error.supplier_mismatch':
      return 'Có dòng phiếu nhập không thuộc nhà cung cấp này.';
    case 'payment_request.error.currency_mismatch':
      return 'Một yêu cầu thanh toán chỉ gồm các dòng cùng loại tiền.';
    case 'payment_request.error.quantity_exceeds_unbilled':
      return 'Số lượng vượt phần chưa đề nghị thanh toán. Vui lòng tải lại và kiểm tra.';
    case 'payment_request.error.requested_amount_negative':
      return 'Số đề nghị thanh toán không được âm. Chọn thêm hàng hoặc giảm khoản giảm trừ.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền lập yêu cầu thanh toán.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}
