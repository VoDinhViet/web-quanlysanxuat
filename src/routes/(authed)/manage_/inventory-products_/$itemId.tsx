import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { itemInventoryQueryOptions } from '@/features/inventory-products/api/options';
import { InventoryProductDetailPage } from '@/features/inventory-products/pages/InventoryProductDetailPage';
import { inventoryProductDetailSearchSchema } from '@/features/inventory-products/schemas/inventory-product-detail-search.schema';
import { itemQueryOptions } from '@/features/products/api';

export const Route = createFileRoute(
  '/(authed)/manage_/inventory-products_/$itemId',
)({
  validateSearch: inventoryProductDetailSearchSchema,
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.itemId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.query({
        ...itemQueryOptions(params.itemId),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...itemInventoryQueryOptions(params.itemId),
        staleTime: 'static',
      }),
    ]),
  component: InventoryProductDetailPage,
  pendingComponent: LayoutPagePending,
});
