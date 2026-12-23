import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

export const receiptApiBasePaths: Record<ReceiptStockKind, string> = {
  [ReceiptStockKind.MATERIAL]: '/api/inventory-receipts',
  [ReceiptStockKind.FINISHED_GOODS]: '/api/finished-goods-receipts',
};
