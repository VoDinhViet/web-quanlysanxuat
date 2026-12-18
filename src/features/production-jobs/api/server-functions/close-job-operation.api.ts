import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { closeJobOperationSchema } from '@/lib/close-job-operation.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCloseJobOperationErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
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
      return 'SL đạt chưa chạm mức yêu cầu của công đoạn nên chưa đóng được.';
    case 'production_execution.error.operation_not_assigned':
      return 'Bạn không được phân công công đoạn này.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền đóng công đoạn.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Closes an operation by hand. A legacy Job closes below plan with a required reason that goes into
// the Job's log; an NG-threshold Job closes once the required quantity is reached, no reason. POST /production-execution/operations/:jobOperationId/close → 204.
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
