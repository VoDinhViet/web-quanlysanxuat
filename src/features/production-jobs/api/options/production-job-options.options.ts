import { queryOptions } from '@tanstack/react-query';

import { getProductionJobOptions } from '@/features/production-jobs/api/server-functions/get-production-job-options.api';
import type { ProductionJobStatus } from '@/lib/types/production-job.type';

export const productionJobOptionsQueryOptions = (
  q: string,
  status?: ProductionJobStatus,
  statuses?: ProductionJobStatus[],
) =>
  queryOptions({
    queryKey: ['production-jobs', 'options', q, status, statuses],
    queryFn: () => getProductionJobOptions({ data: { q, status, statuses } }),
    staleTime: 5 * 60_000,
  });
