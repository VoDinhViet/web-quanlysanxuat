import { queryOptions } from '@tanstack/react-query';

import { getHeldRequisitions } from '@/features/inventory-supplies/api/server-functions/get-held-requisitions.api';
import type { HeldRequisitionsSearch } from '@/lib/types/held-requisition.type';

export const heldRequisitionsQueryOptions = (
  itemId: string,
  search: HeldRequisitionsSearch,
) =>
  queryOptions({
    queryKey: ['inventory-supplies', 'held-requisitions', itemId, search],
    staleTime: 0,
    queryFn: () => getHeldRequisitions({ data: { itemId, ...search } }),
  });
