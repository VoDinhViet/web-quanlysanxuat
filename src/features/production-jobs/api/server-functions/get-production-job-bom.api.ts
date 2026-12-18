import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { ProductionJobIssue } from '@/lib/types/production-job.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetProductionJobBomErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'production_job.error.not_found':
      return 'Không tìm thấy Job.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const getProductionJobBomSchema = z.object({
  productionJobId: z.uuid(),
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  q: optional(z.string().trim()),
});

// Tab "BOM"'s source — GET /production-jobs/:jobId/bom returns the Job's supply demand
// (paginated), NOT the BOM tree despite the route's name. See ProductionJobIssue's doc comment.
export const getProductionJobBom = createServerFn({ method: 'GET' })
  .validator(getProductionJobBomSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<ProductionJobIssue>> => {
    try {
      const { productionJobId, ...params } = data;
      const response = await http.get<PaginatedResponse<ProductionJobIssue>>(
        `/api/production-jobs/${productionJobId}/bom`,
        { params },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getProductionJobBom');

      throw new Error(resolveGetProductionJobBomErrorMessage(error));
    }
  });
