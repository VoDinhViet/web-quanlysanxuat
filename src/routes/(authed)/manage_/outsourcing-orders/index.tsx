import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { outsourcingOrdersQueryOptions } from '@/features/outsourcing-orders/api/options';
import { OutsourcingOrdersPage } from '@/features/outsourcing-orders/pages/OutsourcingOrdersPage';
import { outsourcingOrdersSearchSchema } from '@/features/outsourcing-orders/schemas/outsourcing-orders-search.schema';

export const Route = createFileRoute('/(authed)/manage_/outsourcing-orders/')({
  validateSearch: outsourcingOrdersSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...outsourcingOrdersQueryOptions(
        outsourcingOrdersSearchSchema.parse(location.search),
      ),
      staleTime: 'static',
    }),
  component: OutsourcingOrdersPage,
  pendingComponent: PagePending,
});
