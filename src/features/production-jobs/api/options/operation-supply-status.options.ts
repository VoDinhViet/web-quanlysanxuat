import { queryOptions } from '@tanstack/react-query';

import { getSupplyStatus } from '@/features/production-jobs/api/server-functions/get-supply-status.api';

export function operationSupplyStatusQueryOptions(jobOperationId: string) {
  return queryOptions({
    queryKey: ['production-jobs', 'supply-status', jobOperationId],
    queryFn: () => getSupplyStatus({ data: { jobOperationId } }),
    staleTime: 0,
  });
}
