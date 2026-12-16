import { queryOptions } from '@tanstack/react-query';

import { getFinishedGoodsReceiptItems } from '@/features/inventory-receipts/api/server-functions/get-finished-goods-receipt-items.api';

type FinishedGoodsReceiptItemsParams = {
  receiptId: string;
  page: number;
  limit: number;
};

export const finishedGoodsReceiptItemsQueryOptions = (
  params: FinishedGoodsReceiptItemsParams,
) =>
  queryOptions({
    queryKey: ['inventory-receipts', 'finished-goods-items', params],
    queryFn: () => getFinishedGoodsReceiptItems({ data: params }),
  });
