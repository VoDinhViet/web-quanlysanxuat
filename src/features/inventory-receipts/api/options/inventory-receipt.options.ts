import { queryOptions } from '@tanstack/react-query';

import { getInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/get-inventory-receipt.api';
import type { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

export const inventoryReceiptQueryOptions = (
  receiptId: string,
  stockKind: ReceiptStockKind,
) =>
  queryOptions({
    queryKey: ['inventory-receipts', 'detail', receiptId],
    staleTime: 0,
    queryFn: () => getInventoryReceipt({ data: { receiptId, stockKind } }),
  });
