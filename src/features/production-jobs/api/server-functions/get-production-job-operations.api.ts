import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { ProductionJobBomItem } from '@/lib/types/production-job.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetProductionJobOperationsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'production_job.error.not_found':
      return 'Không tìm thấy Job.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getProductionJobOperations = createServerFn({ method: 'GET' })
  .validator(
    z.object({ productionJobId: z.uuid(), operationId: z.uuid().optional() }),
  )
  .handler(async ({ data }): Promise<ProductionJobBomItem[]> => {
    try {
      const response = await http.get<ProductionJobBomItem[]>(
        `/api/production-jobs/${data.productionJobId}/operations`,
        { params: { operationId: data.operationId } },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getProductionJobOperations');

      throw new Error(resolveGetProductionJobOperationsErrorMessage(error));
    }
  });
