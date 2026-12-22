import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import { getSupplyStatus } from '@/features/production-jobs/api/server-functions/get-supply-status.api';

export function operationSupplyStatusQueryOptions(
  jobOperationId: string,
  quantity: number,
) {
  return queryOptions({
    queryKey: ['production-jobs', 'supply-status', jobOperationId, quantity],
    queryFn: () => getSupplyStatus({ data: { jobOperationId, quantity } }),
    // Keeps the list on screen while the typed quantity changes.
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}
