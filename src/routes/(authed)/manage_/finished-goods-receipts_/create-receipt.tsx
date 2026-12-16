import { createFileRoute } from '@tanstack/react-router';

import { CreateFinishedGoodsReceiptPage } from '@/features/inventory-receipts/pages/CreateFinishedGoodsReceiptPage';

export const Route = createFileRoute(
  '/(authed)/manage_/finished-goods-receipts_/create-receipt',
)({
  component: CreateFinishedGoodsReceiptPage,
});
