import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { purchaseLedgerQueryOptions } from '@/features/purchase-ledger/api/options';
import { PurchaseLedgerPage } from '@/features/purchase-ledger/pages/PurchaseLedgerPage';
import { purchaseLedgerSearchSchema } from '@/features/purchase-ledger/schemas/purchase-ledger-search.schema';

export const Route = createFileRoute('/(authed)/manage_/purchase-ledger/')({
  validateSearch: purchaseLedgerSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...purchaseLedgerQueryOptions(
        purchaseLedgerSearchSchema.parse(location.search),
      ),
      staleTime: 'static',
    }),
  component: PurchaseLedgerPage,
  pendingComponent: PagePending,
});
