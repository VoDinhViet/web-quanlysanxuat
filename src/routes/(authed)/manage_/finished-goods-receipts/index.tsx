import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { inventoryReceiptsQueryOptions } from '@/features/inventory-receipts/api/options';
import { FinishedGoodsReceiptsPage } from '@/features/inventory-receipts/pages/FinishedGoodsReceiptsPage';
import { inventoryReceiptsSearchSchema } from '@/features/inventory-receipts/schemas/inventory-receipts-search.schema';
import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

export const Route = createFileRoute(
  '/(authed)/manage_/finished-goods-receipts/',
)({
  validateSearch: inventoryReceiptsSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...inventoryReceiptsQueryOptions(
        inventoryReceiptsSearchSchema.parse(location.search),
        ReceiptStockKind.FINISHED_GOODS,
      ),
      staleTime: 'static',
    }),
  component: FinishedGoodsReceiptsPage,
  pendingComponent: PagePending,
});
