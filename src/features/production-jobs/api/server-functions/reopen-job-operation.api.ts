import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { reopenJobOperationSchema } from '@/lib/close-job-operation.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveReopenJobOperationErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'production_job_operation.error.not_found':
      return 'Không tìm thấy công đoạn.';
    case 'production_execution.error.job_suspended':
      return 'Job đang treo vì NCR công đoạn. Quyết định NCR trước khi thao tác tiếp.';
    case 'production_job.error.invalid_status_transition':
      return 'Chỉ mở lại được công đoạn khi Job đang sản xuất.';
    case 'production_execution.error.operation_not_closed_manually':
      return 'Công đoạn này chưa được đóng bằng tay. Vui lòng tải lại trang.';
    case 'production_execution.error.successor_already_reported':
      return 'Công đoạn sau đã có báo cáo kể từ lúc đóng, không mở lại được.';
    case 'production_execution.error.operation_not_assigned':
      return 'Bạn không được phân công công đoạn này.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền mở lại công đoạn.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// POST /production-execution/operations/:jobOperationId/reopen → 204.
export const reopenJobOperation = createServerFn({ method: 'POST' })
  .validator(reopenJobOperationSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(
        `/api/production-execution/operations/${data.jobOperationId}/reopen`,
      );
    } catch (error) {
      logHttpError(error, 'reopenJobOperation');

      throw new Error(resolveReopenJobOperationErrorMessage(error));
    }
  });
