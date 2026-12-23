import { queryOptions } from '@tanstack/react-query';

import { getBillableItems } from '@/features/payment-requests/api/server-functions/get-billable-items.api';

export const billableItemsQueryOptions = (supplierId: string) =>
  queryOptions({
    queryKey: ['payment-requests', 'billable-items', supplierId],
    staleTime: 0,
    gcTime: 0,
    queryFn: () => getBillableItems({ data: { supplierId } }),
  });
