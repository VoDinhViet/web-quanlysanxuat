import { createFileRoute } from '@tanstack/react-router';

import { CreateInventoryReceiptPage } from '@/features/inventory-receipts/pages/CreateInventoryReceiptPage';
import { createInventoryReceiptLaneSearchSchema } from '@/features/inventory-receipts/schemas/create-inventory-receipt-lane-search.schema';

export const Route = createFileRoute(
  '/(authed)/manage_/inventory-receipts_/create-receipt',
)({
  validateSearch: createInventoryReceiptLaneSearchSchema,
  component: CreateInventoryReceiptPage,
});
