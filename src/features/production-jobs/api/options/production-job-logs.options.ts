import { queryOptions } from '@tanstack/react-query';

import { getProductionJobLogs } from '@/features/production-jobs/api/server-functions/get-production-job-logs.api';

export const productionJobLogsQueryOptions = (
  productionJobId: string,
  page: number,
  limit: number,
) =>
  queryOptions({
    queryKey: ['production-jobs', 'logs', productionJobId, page, limit],
    queryFn: () =>
      getProductionJobLogs({ data: { productionJobId, page, limit } }),
  });
