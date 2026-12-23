import { queryOptions } from '@tanstack/react-query';

import { getItemInventory } from '@/features/inventory-products/api/server-functions/get-item-inventory.api';

export const itemInventoryQueryOptions = (itemId: string) =>
  queryOptions({
    queryKey: ['inventory-products', 'detail', itemId],
    staleTime: 0,
    queryFn: () => getItemInventory({ data: { itemId } }),
  });
