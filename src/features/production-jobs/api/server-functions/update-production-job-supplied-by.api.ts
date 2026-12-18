import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { updateProductionJobSuppliedBySchema } from '@/features/production-jobs/schemas/update-production-job-supplied-by.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateProductionJobSuppliedByErrorMessage(
  error: unknown,
): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'production_job.error.not_found':
      return 'Không tìm thấy Job.';
    case 'production_job.error.invalid_status_transition':
      return 'Job đã xác nhận kế hoạch, không thể đổi nguồn vật tư. Vui lòng tải lại trang.';
    case 'production_job_issue.error.item_not_supply':
      return 'Không tìm thấy vật tư trong Job. Vui lòng tải lại trang.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền sửa vật tư của Job.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Switch a supply between bought and customer-supplied — only while the Job is PENDING.
export const updateProductionJobSuppliedBy = createServerFn({ method: 'POST' })
  .validator(updateProductionJobSuppliedBySchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { productionJobId, nodeId, suppliedBy } = data;
      await http.patch(
        `/api/production-jobs/${productionJobId}/bom-nodes/${nodeId}/supplied-by`,
        { suppliedBy },
      );
    } catch (error) {
      logHttpError(error, 'updateProductionJobSuppliedBy');

      throw new Error(resolveUpdateProductionJobSuppliedByErrorMessage(error));
    }
  });
