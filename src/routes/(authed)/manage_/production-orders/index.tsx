import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { productionOrdersQueryOptions } from '@/features/production-orders/api/options';
import { ProductionOrdersPage } from '@/features/production-orders/pages/ProductionOrdersPage';
import { productionOrdersSearchSchema } from '@/features/production-orders/schemas/production-orders-search.schema';

export const Route = createFileRoute('/(authed)/manage_/production-orders/')({
  validateSearch: productionOrdersSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...productionOrdersQueryOptions(
        productionOrdersSearchSchema.parse(location.search),
      ),
      staleTime: 'static',
    }),
  component: ProductionOrdersPage,
  pendingComponent: PagePending,
});
