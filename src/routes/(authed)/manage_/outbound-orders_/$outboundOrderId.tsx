import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import {
  outboundOrderItemsQueryOptions,
  outboundOrderQueryOptions,
} from '@/features/outbound-orders/api/options';
import { OutboundOrderDetailPage } from '@/features/outbound-orders/pages/OutboundOrderDetailPage';
import { outboundOrderDetailSearchSchema } from '@/features/outbound-orders/schemas/outbound-order-detail-search.schema';

export const Route = createFileRoute(
  '/(authed)/manage_/outbound-orders_/$outboundOrderId',
)({
  validateSearch: outboundOrderDetailSearchSchema,
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.outboundOrderId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.query({
        ...outboundOrderQueryOptions(params.outboundOrderId),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...outboundOrderItemsQueryOptions(params.outboundOrderId),
        staleTime: 'static',
      }),
    ]),
  component: OutboundOrderDetailPage,
  pendingComponent: LayoutPagePending,
});
