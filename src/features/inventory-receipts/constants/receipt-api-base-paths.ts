import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

export const receiptApiBasePaths: Record<ReceiptStockKind, string> = {
  [ReceiptStockKind.SUPPLY]: '/api/inventory-receipts',
  [ReceiptStockKind.PRODUCT]: '/api/finished-goods-receipts',
};
