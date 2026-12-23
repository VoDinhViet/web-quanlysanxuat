import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { productionExecutionSearchSchema } from '@/features/production-execution/schemas/production-execution-search.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { ProductionExecutionOperation } from '@/lib/types/production-job.type';

const getProductionExecutionOperationsParamsSchema =
  productionExecutionSearchSchema
    .pick({
      q: true,
      partnerId: true,
      dueDateFrom: true,
      dueDateTo: true,
      operationSort: true,
    })
    .transform(({ dueDateFrom, dueDateTo, operationSort, ...rest }) => ({
      ...rest,
      startDate: dueDateFrom,
      endDate: dueDateTo,
      sort: operationSort,
    }));

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetProductionExecutionOperationsErrorMessage(
  error: unknown,
): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem danh sách công đoạn.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getProductionExecutionOperations = createServerFn({
  method: 'GET',
})
  .validator(getProductionExecutionOperationsParamsSchema)
  .handler(async ({ data }): Promise<ProductionExecutionOperation[]> => {
    try {
      const response = await http.get<ProductionExecutionOperation[]>(
        '/api/production-execution/operations',
        { params: data },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getProductionExecutionOperations');

      throw new Error(
        resolveGetProductionExecutionOperationsErrorMessage(error),
      );
    }
  });
