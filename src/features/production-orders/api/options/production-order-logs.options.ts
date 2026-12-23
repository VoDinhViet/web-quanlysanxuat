import { queryOptions } from '@tanstack/react-query';

import { getProductionOrderLogs } from '@/features/production-orders/api/server-functions/get-production-order-logs.api';

const productionOrderLogsPageLimit = 10;

export const productionOrderLogsQueryOptions = (
  productionOrderId: string,
  page: number,
) =>
  queryOptions({
    queryKey: ['production-orders', 'logs', productionOrderId, page],
    queryFn: () =>
      getProductionOrderLogs({
        data: {
          productionOrderId,
          page,
          limit: productionOrderLogsPageLimit,
        },
      }),
  });
