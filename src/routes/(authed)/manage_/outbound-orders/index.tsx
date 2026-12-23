import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { outboundOrdersQueryOptions } from '@/features/outbound-orders/api/options';
import { OutboundOrdersPage } from '@/features/outbound-orders/pages/OutboundOrdersPage';
import { outboundOrdersSearchSchema } from '@/features/outbound-orders/schemas/outbound-orders-search.schema';

export const Route = createFileRoute('/(authed)/manage_/outbound-orders/')({
  validateSearch: outboundOrdersSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...outboundOrdersQueryOptions(
        outboundOrdersSearchSchema.parse(location.search),
      ),
      staleTime: 'static',
    }),
  component: OutboundOrdersPage,
  pendingComponent: PagePending,
});
