import { queryOptions } from '@tanstack/react-query';

import { getBillableReceipts } from '@/features/payment-requests/api/server-functions/get-billable-receipts.api';

type BillableReceiptsSearch = {
  page: number;
  limit: number;
  q?: string;
};

export const billableReceiptsQueryOptions = (search: BillableReceiptsSearch) =>
  queryOptions({
    queryKey: ['payment-requests', 'billable-receipts', search],
    // Posting receipts and returns elsewhere changes it, so always revalidate on mount.
    staleTime: 0,
    queryFn: () => getBillableReceipts({ data: search }),
  });
