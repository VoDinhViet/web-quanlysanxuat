import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { purchaseOrderQueryOptions } from '@/features/purchase-orders/api/options';
import { PurchaseOrderDetailPage } from '@/features/purchase-orders/pages/PurchaseOrderDetailPage';

export const Route = createFileRoute(
  '/(authed)/manage_/purchase-orders_/$purchaseOrderId',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.purchaseOrderId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    context.queryClient.query({
      ...purchaseOrderQueryOptions(params.purchaseOrderId),
      staleTime: 'static',
    }),
  component: PurchaseOrderDetailPage,
  pendingComponent: LayoutPagePending,
});
