import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import {
  outsourcingOrderItemsQueryOptions,
  outsourcingOrderQueryOptions,
} from '@/features/outsourcing-orders/api/options';
import { UpdateOutsourcingOrderPage } from '@/features/outsourcing-orders/pages/UpdateOutsourcingOrderPage';
import { unitOptionsQueryOptions } from '@/features/units/api';
import { canUpdateOutsourcingOrder } from '@/lib/types/outsourcing-order.type';

export const Route = createFileRoute(
  '/(authed)/manage_/outsourcing-orders_/$outsourcingOrderId_/update',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.outsourcingOrderId).success)
      throw notFound();
  },
  loader: async ({ context, params }) => {
    const [order] = await Promise.all([
      context.queryClient.query({
        ...outsourcingOrderQueryOptions(params.outsourcingOrderId),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...outsourcingOrderItemsQueryOptions(params.outsourcingOrderId),
        staleTime: 'static',
      }),
      context.queryClient.query(unitOptionsQueryOptions()),
    ]);

    if (!canUpdateOutsourcingOrder(order.status)) {
      throw redirect({
        to: '/manage/outsourcing-orders/$outsourcingOrderId',
        params: { outsourcingOrderId: params.outsourcingOrderId },
      });
    }
  },
  component: UpdateOutsourcingOrderPage,
  pendingComponent: LayoutPagePending,
});
