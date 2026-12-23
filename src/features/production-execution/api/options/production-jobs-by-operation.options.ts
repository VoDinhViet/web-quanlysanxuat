import { queryOptions } from '@tanstack/react-query';

import { getProductionJobsByOperation } from '@/features/production-execution/api/server-functions/get-production-jobs-by-operation.api';
import type { ProductionExecutionSearchSchema } from '@/features/production-execution/schemas/production-execution-search.schema';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { ProductionJobByOperation } from '@/lib/types/production-job.type';

const emptyPage: PaginatedResponse<ProductionJobByOperation> = {
  data: [],
  pagination: {
    limit: 0,
    currentPage: 1,
    nextPage: null,
    previousPage: null,
    totalRecords: 0,
    totalPages: 0,
  },
};

export const productionJobsByOperationQueryOptions = (
  search: ProductionExecutionSearchSchema,
) =>
  queryOptions({
    queryKey: ['production-execution', 'list', search],
    staleTime: 0,
    queryFn: () =>
      search.operationId
        ? getProductionJobsByOperation({
            data: { ...search, operationId: search.operationId },
          })
        : Promise.resolve(emptyPage),
  });
