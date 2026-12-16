import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { purchaseOrderQueryOptions } from '@/features/purchase-orders/api/options';
import { PurchaseOrderDetailPage } from '@/features/purchase-orders/pages/PurchaseOrderDetailPage';

// No `validateSearch` — a single always-visible section, items table isn't paginated, same as
// purchase-quotations_/$purchaseQuotationId.tsx / purchase-requests_/$purchaseRequestId.tsx.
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
