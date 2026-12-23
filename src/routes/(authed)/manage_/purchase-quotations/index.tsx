import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { purchaseQuotationsQueryOptions } from '@/features/purchase-quotations/api/options';
import { PurchaseQuotationsPage } from '@/features/purchase-quotations/pages/PurchaseQuotationsPage';
import { purchaseQuotationsSearchSchema } from '@/features/purchase-quotations/schemas/purchase-quotations-search.schema';

export const Route = createFileRoute('/(authed)/manage_/purchase-quotations/')({
  validateSearch: purchaseQuotationsSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...purchaseQuotationsQueryOptions(
        purchaseQuotationsSearchSchema.parse(location.search),
      ),
      staleTime: 'static',
    }),
  component: PurchaseQuotationsPage,
  pendingComponent: PagePending,
});
