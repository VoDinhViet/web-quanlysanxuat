import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import {
  orderItemsQueryOptions,
  orderQueryOptions,
} from '@/features/orders/api/options';
import { UpdateOrderPage } from '@/features/orders/pages/UpdateOrderPage';
import { canUpdateOrder } from '@/lib/types/order.type';

export const Route = createFileRoute(
  '/(authed)/manage_/orders_/$orderId_/update',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.orderId).success) throw notFound();
  },
  loader: async ({ context, params }) => {
    const [order] = await Promise.all([
      context.queryClient.query({
        ...orderQueryOptions(params.orderId),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...orderItemsQueryOptions(params.orderId),
        staleTime: 'static',
      }),
    ]);

    if (!canUpdateOrder(order.status)) {
      throw redirect({
        to: '/manage/orders/$orderId',
        params: { orderId: params.orderId },
      });
    }
  },
  component: UpdateOrderPage,
  pendingComponent: LayoutPagePending,
});
