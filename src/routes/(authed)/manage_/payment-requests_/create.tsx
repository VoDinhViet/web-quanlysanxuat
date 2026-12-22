import { createFileRoute } from '@tanstack/react-router';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { CreatePaymentRequestPage } from '@/features/payment-requests/pages/CreatePaymentRequestPage';
import { createPaymentRequestSearchSchema } from '@/features/payment-requests/schemas/create-payment-request-search.schema';

export const Route = createFileRoute(
  '/(authed)/manage_/payment-requests_/create',
)({
  validateSearch: createPaymentRequestSearchSchema,
  component: CreatePaymentRequestPage,
  pendingComponent: LayoutPagePending,
});
