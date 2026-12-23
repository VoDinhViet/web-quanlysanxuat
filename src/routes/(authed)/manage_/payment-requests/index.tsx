import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { paymentRequestsQueryOptions } from '@/features/payment-requests/api/options';
import { PaymentRequestsPage } from '@/features/payment-requests/pages/PaymentRequestsPage';
import { paymentRequestsSearchSchema } from '@/features/payment-requests/schemas/payment-requests-search.schema';

export const Route = createFileRoute('/(authed)/manage_/payment-requests/')({
  validateSearch: paymentRequestsSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...paymentRequestsQueryOptions(
        paymentRequestsSearchSchema.parse(location.search),
      ),
      staleTime: 'static',
    }),
  component: PaymentRequestsPage,
  pendingComponent: PagePending,
});
