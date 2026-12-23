import { createServerFn } from '@tanstack/react-start';

import { outsourcingOrderPayloadSchema } from '@/features/outsourcing-orders/schemas/outsourcing-order-payload.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateOutsourcingOrderErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'supplier.error.not_found':
      return 'Nhà cung cấp gia công không tồn tại.';
    case 'outsourcing_order.error.items_required':
      return 'Phiếu cần ít nhất một chi tiết cần gia công.';
    case 'outsourcing_order.error.duplicate_operation':
      return 'Có chi tiết bị chọn trùng công đoạn.';
    case 'outsourcing_order.error.mixed_operations':
      return 'Mỗi phiếu chỉ được gửi gia công cùng một công đoạn.';
    case 'outsourcing_order.error.planned_quantity_exceeded':
      return 'Số lượng gửi vượt định mức còn lại của công đoạn. Vui lòng kiểm tra lại số lượng.';
    case 'production_execution.error.job_suspended':
      return 'Job đang treo vì NCR công đoạn. Quyết định NCR trước khi gửi gia công.';
    case 'production_job.error.invalid_status_transition':
      return 'Job không còn nhận gia công ngoài. Vui lòng tải lại trang.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền tạo phiếu gia công ngoài.';
    case 'common.error.date_before_start':
      return 'Ngày hẹn về không được trước ngày gửi.';
    case 'outsourcing_order.error.operation_not_outsourced':
      return 'Công đoạn được chọn không phải công đoạn gia công ngoài.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const createOutsourcingOrder = createServerFn({ method: 'POST' })
  .validator(outsourcingOrderPayloadSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post('/api/outsourcing-orders', data);
    } catch (error) {
      logHttpError(error, 'createOutsourcingOrder');

      throw new Error(resolveCreateOutsourcingOrderErrorMessage(error));
    }
  });
