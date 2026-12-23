import { createFileRoute } from '@tanstack/react-router';

import { CreateOutsourcingReceiptPage } from '@/features/outsourcing-receipts/pages/CreateOutsourcingReceiptPage';

export const Route = createFileRoute(
  '/(authed)/manage_/outsourcing-receipts_/create',
)({
  component: CreateOutsourcingReceiptPage,
});
