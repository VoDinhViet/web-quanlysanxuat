import { createFileRoute } from '@tanstack/react-router';

import { PurchaseRequestCreatePage } from '@/features/purchase-requests/pages/PurchaseRequestCreatePage';

export const Route = createFileRoute(
  '/(authed)/manage_/purchase-requests_/create',
)({
  component: PurchaseRequestCreatePage,
});
