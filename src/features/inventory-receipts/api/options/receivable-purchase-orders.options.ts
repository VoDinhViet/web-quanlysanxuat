import { queryOptions } from '@tanstack/react-query';

import { getReceivablePurchaseOrders } from '@/features/inventory-receipts/api/server-functions/get-receivable-purchase-orders.api';

export const receivablePurchaseOrdersQueryOptions = (search: {
  page: number;
  limit: number;
  q?: string;
  supplyKeyword?: string;
}) =>
  queryOptions({
    queryKey: ['purchase-orders', 'receivable', search],
    queryFn: () => getReceivablePurchaseOrders({ data: search }),
  });
