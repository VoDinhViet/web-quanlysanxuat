import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

// Each stock kind has its own controller on the backend, guarded by its own permission set.
export const receiptApiBasePaths: Record<ReceiptStockKind, string> = {
  [ReceiptStockKind.MATERIAL]: '/api/inventory-receipts',
  [ReceiptStockKind.FINISHED_GOODS]: '/api/finished-goods-receipts',
};
