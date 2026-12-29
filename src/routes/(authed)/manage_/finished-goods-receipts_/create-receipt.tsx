import { createFileRoute } from '@tanstack/react-router';

import { CreateProductReceiptPage } from '@/features/inventory-receipts/pages/CreateProductReceiptPage';

export const Route = createFileRoute(
  '/(authed)/manage_/finished-goods-receipts_/create-receipt',
)({
  component: CreateProductReceiptPage,
});
