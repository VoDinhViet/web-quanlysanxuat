import { queryOptions } from '@tanstack/react-query';

import { getBillableItems } from '@/features/payment-requests/api/server-functions/get-billable-items.api';

export const billableItemsQueryOptions = (supplierId: string) =>
  queryOptions({
    queryKey: ['payment-requests', 'billable-items', supplierId],
    // Posting receipts and returns elsewhere changes it, and the create form ticks lines from the
    // first answer it gets: never serve an old one.
    staleTime: 0,
    gcTime: 0,
    queryFn: () => getBillableItems({ data: { supplierId } }),
  });
