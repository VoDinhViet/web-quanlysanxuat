import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { purchaseOrdersQueryOptions } from '@/features/purchase-orders/api/options';
import { PurchaseOrdersPage } from '@/features/purchase-orders/pages/PurchaseOrdersPage';
import { purchaseOrdersSearchSchema } from '@/features/purchase-orders/schemas/purchase-orders-search.schema';
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';

export const Route = createFileRoute('/(authed)/manage_/purchase-orders/')({
  validateSearch: purchaseOrdersSearchSchema,
  loader: ({ context, location }) =>
    Promise.all([
      context.queryClient.query({
        ...purchaseOrdersQueryOptions(
          purchaseOrdersSearchSchema.parse(location.search),
        ),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...supplierOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: PurchaseOrdersPage,
  pendingComponent: PagePending,
});
