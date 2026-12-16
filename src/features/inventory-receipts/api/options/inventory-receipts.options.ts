import { queryOptions } from '@tanstack/react-query';

import { getInventoryReceipts } from '@/features/inventory-receipts/api/server-functions/get-inventory-receipts.api';
import type { InventoryReceiptsSearchSchema } from '@/features/inventory-receipts/schemas/inventory-receipts-search.schema';
import type { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

export const inventoryReceiptsQueryOptions = (
  search: InventoryReceiptsSearchSchema,
  stockKind: ReceiptStockKind,
) =>
  queryOptions({
    queryKey: ['inventory-receipts', 'list', stockKind, search],
    // Fast-moving tier (see src/router.tsx): status is synced by other users' IQC/return actions, so always revalidate on mount.
    staleTime: 0,
    queryFn: () => getInventoryReceipts({ data: { ...search, stockKind } }),
  });
