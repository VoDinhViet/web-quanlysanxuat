import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { fileFieldSchema, resolveApiFileIds } from '@/lib/file-field.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateJobOperationReportErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'production_execution.error.supply_not_issued':
      return `Chưa lãnh đủ vật tư: ${error.response.data.details?.map((detail) => detail.message).join('; ')}.`;
    case 'production_job.error.not_found':
      return 'Không tìm thấy Job.';
    case 'production_execution.error.job_suspended':
      return 'Job đang treo vì NCR công đoạn. Quyết định NCR trước khi thao tác tiếp.';
    case 'production_job.error.invalid_status_transition':
      return 'Chỉ có thể báo cáo khi Job đang sản xuất.';
    case 'production_job_operation.error.not_found':
      return 'Không tìm thấy công đoạn.';
    case 'production_job_operation.error.outsource_not_editable':
      return 'Công đoạn gia công ngoài tự cập nhật khi nhận hàng (OS-IN), không nhập tay.';
    case 'production_job_operation.error.assembly_not_ready':
      return 'Chưa thể báo cáo công đoạn này vì bước đứng trước hoặc chi tiết khác trong Job chưa hoàn thành.';
    case 'production_execution.error.report_exceeds_input':
      return 'SL đạt + SL không đạt không được vượt mức đầu vào của công đoạn.';
    case 'production_execution.error.operation_closed_manually':
      return 'Công đoạn đã đóng tay — mở lại công đoạn để nhập báo cáo.';
    case 'production_job_operation.error.quantity_required':
      return 'Vui lòng nhập SL đạt hoặc SL không đạt lớn hơn 0.';
    case 'production_job_operation.error.completed_quantity_exceeds_planned':
    case 'production_job_operation.error.completed_plus_rejected_exceeds_planned':
      return 'SL hoàn thành không được vượt quá SL kế hoạch.';
    default:
      return (
        (error.response?.data.message !== 'Error' &&
          error.response?.data.message) ||
        GENERIC_ERROR_MESSAGE
      );
  }
}

// Nhận `completedQuantityDelta`/`rejectedQuantityDelta` — SL cộng thêm lần này, BE tự cộng dồn
// (khoá row, an toàn hơn tự cộng ở FE rồi gửi tuyệt đối). `jobOperationId` là id của
// `production_job_operations` (route param), khác `operationId` (công đoạn danh mục) — xem
// create-job-operation-report.schema.ts.
const createJobOperationReportParamsSchema = z
  .object({
    jobOperationId: z.uuid(),
    completedQuantityDelta: z.number().min(0),
    rejectedQuantityDelta: z.number().min(0),
    note: z.string().trim().max(500).optional(),
    images: z.array(fileFieldSchema).default([]),
  })
  .transform(({ images, ...rest }) => ({
    ...rest,
    imageFileIds: resolveApiFileIds(images),
  }));

// Nhập báo cáo hoàn thành công đoạn — POST /production-execution/operations/:jobOperationId/reports
// — đường ghi DUY NHẤT vào `production_job_operations` từ FE (đường ghi đè cũ `PATCH
// /production-jobs/:jobId/operations/:operationId` đã xoá). Route này cộng dồn phía server + ghi
// nhật ký từng lần báo cáo (append-only), trả `204`. Tên hàm khớp
// ProductionExecutionService.createJobOperationReport bên BE. Nằm ở production-jobs (chủ sở hữu
// entity `production_job_operations`) dù lịch sử được viết cho production-execution — dialog gọi
// nó (`src/components/shared/composites/JobOperationReportDialog.tsx`) giờ dùng chung bởi cả 2
// màn.
export const createJobOperationReport = createServerFn({ method: 'POST' })
  .validator(createJobOperationReportParamsSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { jobOperationId, ...body } = data;
      await http.post(
        `/api/production-execution/operations/${jobOperationId}/reports`,
        body,
      );
    } catch (error) {
      logHttpError(error, 'createJobOperationReport');

      throw new Error(resolveCreateJobOperationReportErrorMessage(error));
    }
  });
