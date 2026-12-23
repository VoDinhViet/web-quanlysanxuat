import { noop } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import {
  orderStatsQueryOptions,
  ordersQueryOptions,
} from '@/features/orders/api/options';
import { OrdersPage } from '@/features/orders/pages/OrdersPage';
import { ordersSearchSchema } from '@/features/orders/schemas/orders-search.schema';

export const Route = createFileRoute('/(authed)/manage_/orders/')({
  validateSearch: ordersSearchSchema,
  loader: ({ context, location }) => {
    void context.queryClient.query(orderStatsQueryOptions()).catch(noop);

    return context.queryClient.query({
      ...ordersQueryOptions(ordersSearchSchema.parse(location.search)),
      staleTime: 'static',
    });
  },
  component: OrdersPage,
  pendingComponent: PagePending,
});
