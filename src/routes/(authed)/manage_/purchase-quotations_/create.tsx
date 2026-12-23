import { createFileRoute } from '@tanstack/react-router';

import { CreateQuotationPage } from '@/features/purchase-quotations/pages/CreateQuotationPage';

export const Route = createFileRoute(
  '/(authed)/manage_/purchase-quotations_/create',
)({
  component: CreateQuotationPage,
});
