import { queryOptions } from '@tanstack/react-query';

import { getSupplyInventory } from '@/features/inventory-supplies/api/server-functions/get-supply-inventory.api';
import type { InventorySuppliesSearchSchema } from '@/features/inventory-supplies/schemas/inventory-supplies-search.schema';

export const supplyInventoryQueryOptions = (
  search: InventorySuppliesSearchSchema,
) =>
  queryOptions({
    queryKey: ['inventory-supplies', 'list', search],
    queryFn: () => getSupplyInventory({ data: search }),
  });
