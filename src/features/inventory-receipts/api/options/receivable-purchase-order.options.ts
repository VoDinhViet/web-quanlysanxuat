import { queryOptions } from '@tanstack/react-query';

import { getReceivablePurchaseOrder } from '@/features/inventory-receipts/api/server-functions/get-receivable-purchase-order.api';

export const receivablePurchaseOrderQueryOptions = (purchaseOrderId: string) =>
  queryOptions({
    queryKey: ['purchase-orders', 'receivable-detail', purchaseOrderId],
    queryFn: () => getReceivablePurchaseOrder({ data: { purchaseOrderId } }),
  });
