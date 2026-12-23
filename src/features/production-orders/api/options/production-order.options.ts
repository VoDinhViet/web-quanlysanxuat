import { queryOptions } from '@tanstack/react-query';

import { getProductionOrder } from '@/features/production-orders/api/server-functions/get-production-order.api';

export const productionOrderQueryOptions = (productionOrderId: string) =>
  queryOptions({
    queryKey: ['production-orders', 'detail', productionOrderId],
    queryFn: () => getProductionOrder({ data: { productionOrderId } }),
  });
