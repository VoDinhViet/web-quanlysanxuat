import { queryOptions } from '@tanstack/react-query';

import { getItemDeleteBlockers } from '@/features/products/api/server-functions/get-item-delete-blockers.api';

// Read fresh on every open: the blockers change whenever a BOM, order or job changes elsewhere.
export const itemDeleteBlockersQueryOptions = (itemId: string) =>
  queryOptions({
    queryKey: ['items', 'detail', itemId, 'delete-blockers'],
    queryFn: () => getItemDeleteBlockers({ data: { itemId } }),
    staleTime: 0,
  });
