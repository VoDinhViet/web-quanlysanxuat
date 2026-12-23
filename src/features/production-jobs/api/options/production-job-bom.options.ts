import { queryOptions } from '@tanstack/react-query';

import { getProductionJobBom } from '@/features/production-jobs/api/server-functions/get-production-job-bom.api';

type ProductionJobBomParams = {
  page?: number;
  limit?: number;
  q?: string;
};

export const productionJobBomQueryOptions = (
  productionJobId: string,
  params: ProductionJobBomParams,
) =>
  queryOptions({
    queryKey: ['production-jobs', 'bom', productionJobId, params],
    queryFn: () =>
      getProductionJobBom({ data: { productionJobId, ...params } }),
  });
