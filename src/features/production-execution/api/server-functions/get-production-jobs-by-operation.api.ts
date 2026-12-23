import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import {
  ALL_OPERATIONS,
  productionExecutionSearchSchema,
} from '@/features/production-execution/schemas/production-execution-search.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { ProductionJobByOperation } from '@/lib/types/production-job.type';

const getProductionJobsByOperationParamsSchema = productionExecutionSearchSchema
  .extend({ operationId: z.string().trim().min(1) })
  .transform(({ dueDateFrom, dueDateTo, operationId, ...rest }) => ({
    ...rest,
    operationId: operationId === ALL_OPERATIONS ? undefined : operationId,
    startDate: dueDateFrom,
    endDate: dueDateTo,
  }));

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetProductionJobsByOperationErrorMessage(
  error: unknown,
): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem danh sách công việc.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getProductionJobsByOperation = createServerFn({ method: 'GET' })
  .validator(getProductionJobsByOperationParamsSchema)
  .handler(
    async ({ data }): Promise<PaginatedResponse<ProductionJobByOperation>> => {
      try {
        const response = await http.get<
          PaginatedResponse<ProductionJobByOperation>
        >('/api/production-execution/jobs', { params: data });

        return response.data;
      } catch (error) {
        logHttpError(error, 'getProductionJobsByOperation');

        throw new Error(resolveGetProductionJobsByOperationErrorMessage(error));
      }
    },
  );
