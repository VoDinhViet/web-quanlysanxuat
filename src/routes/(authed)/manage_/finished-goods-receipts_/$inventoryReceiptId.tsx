import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { inventoryReceiptQueryOptions } from '@/features/inventory-receipts/api/options';
import { FinishedGoodsReceiptDetailPage } from '@/features/inventory-receipts/pages/FinishedGoodsReceiptDetailPage';
import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

export const Route = createFileRoute(
  '/(authed)/manage_/finished-goods-receipts_/$inventoryReceiptId',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.inventoryReceiptId).success)
      throw notFound();
  },
  loader: ({ context, params }) =>
    context.queryClient.query({
      ...inventoryReceiptQueryOptions(
        params.inventoryReceiptId,
        ReceiptStockKind.FINISHED_GOODS,
      ),
      staleTime: 'static',
    }),
  component: FinishedGoodsReceiptDetailPage,
  pendingComponent: LayoutPagePending,
});
