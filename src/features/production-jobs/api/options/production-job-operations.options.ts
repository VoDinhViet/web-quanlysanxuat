import { queryOptions } from '@tanstack/react-query';

import { getProductionJobOperations } from '@/features/production-jobs/api/server-functions/get-production-job-operations.api';

export const productionJobOperationsQueryOptions = (
  productionJobId: string,
  operationId?: string,
) =>
  queryOptions({
    queryKey: ['production-jobs', 'operations', productionJobId, operationId],
    queryFn: () =>
      getProductionJobOperations({ data: { productionJobId, operationId } }),
  });
