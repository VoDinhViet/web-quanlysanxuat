import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { departmentOptionsQueryOptions } from '@/features/departments/api';
import { purchaseRequestsQueryOptions } from '@/features/purchase-requests/api/options';
import { PurchaseRequestsPage } from '@/features/purchase-requests/pages/PurchaseRequestsPage';
import { purchaseRequestsSearchSchema } from '@/features/purchase-requests/schemas/purchase-requests-search.schema';

export const Route = createFileRoute('/(authed)/manage_/purchase-requests/')({
  validateSearch: purchaseRequestsSearchSchema,
  loader: ({ context, location }) =>
    Promise.all([
      context.queryClient.query({
        ...purchaseRequestsQueryOptions(
          purchaseRequestsSearchSchema.parse(location.search),
        ),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...departmentOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: PurchaseRequestsPage,
  pendingComponent: PagePending,
});
