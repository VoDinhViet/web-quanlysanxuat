import { createServerFn } from '@tanstack/react-start';
import { closeJobOperationSchema } from '@/lib/close-job-operation.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCloseJobOperationErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'production_job_operation.error.not_found':
      return 'Không tìm thấy công đoạn.';
    case 'production_execution.error.job_suspended':
      return 'Job đang treo vì NCR công đoạn. Quyết định NCR trước khi thao tác tiếp.';
    case 'production_job.error.invalid_status_transition':
      return 'Chỉ đóng được công đoạn khi Job đang sản xuất.';
    case 'production_execution.error.operation_already_completed':
      return 'Công đoạn đã hoàn thành hoặc đã được đóng. Vui lòng tải lại trang.';
    case 'production_job_operation.error.assembly_not_ready':
      return 'Chưa thể đóng công đoạn vì bước đứng trước hoặc chi tiết khác trong Job chưa hoàn thành.';
    case 'production_execution.error.manual_close_not_allowed':
      return 'SL đạt chưa chạm mức yêu cầu của công đoạn, hãy nhập lý do để đóng thiếu.';
    case 'production_execution.error.operation_ncr_pending':
      return 'Công đoạn còn NCR chưa đóng. Hoàn thành LSX làm mới hoặc bấm Không tạo LSX trước.';
    case 'production_execution.error.outsourced_goods_pending':
      return 'Hàng còn ở nhà cung cấp và chưa nhận được cái nào. Nhận hàng về hoặc huỷ phiếu gửi gia công trước.';
    case 'production_execution.error.operation_not_assigned':
      return 'Bạn không được phân công công đoạn này.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền đóng công đoạn.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const closeJobOperation = createServerFn({ method: 'POST' })
  .validator(closeJobOperationSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(
        `/api/production-execution/operations/${data.jobOperationId}/close`,
        { reason: data.reason || undefined },
      );
    } catch (error) {
      logHttpError(error, 'closeJobOperation');

      throw new Error(resolveCloseJobOperationErrorMessage(error));
    }
  });
