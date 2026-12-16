import { queryOptions } from '@tanstack/react-query';

import { getSupplyInventory } from '@/features/inventory-supplies/api/server-functions/get-supply-inventory.api';
import type { InventorySuppliesSearchSchema } from '@/features/inventory-supplies/schemas/inventory-supplies-search.schema';

// Key root stays `["inventory-supplies"]` (the feature name), not `["supply-inventory"]`
// (the renamed function) — see .claude/rules/architecture.md: the key root tracks the feature,
// not any one factory inside it.
export const supplyInventoryQueryOptions = (
  search: InventorySuppliesSearchSchema,
) =>
  queryOptions({
    queryKey: ['inventory-supplies', 'list', search],
    queryFn: () => getSupplyInventory({ data: search }),
  });
