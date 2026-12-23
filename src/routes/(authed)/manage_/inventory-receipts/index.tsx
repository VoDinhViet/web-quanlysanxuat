import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { inventoryReceiptsQueryOptions } from '@/features/inventory-receipts/api/options';
import { InventoryReceiptsPage } from '@/features/inventory-receipts/pages/InventoryReceiptsPage';
import { inventoryReceiptsSearchSchema } from '@/features/inventory-receipts/schemas/inventory-receipts-search.schema';
import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

export const Route = createFileRoute('/(authed)/manage_/inventory-receipts/')({
  validateSearch: inventoryReceiptsSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...inventoryReceiptsQueryOptions(
        inventoryReceiptsSearchSchema.parse(location.search),
        ReceiptStockKind.MATERIAL,
      ),
      staleTime: 'static',
    }),
  component: InventoryReceiptsPage,
  pendingComponent: PagePending,
});
