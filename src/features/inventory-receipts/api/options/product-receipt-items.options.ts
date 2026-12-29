import { queryOptions } from '@tanstack/react-query';

import { getProductReceiptItems } from '@/features/inventory-receipts/api/server-functions/get-product-receipt-items.api';

type ProductReceiptItemsParams = {
  receiptId: string;
  page: number;
  limit: number;
};

export const productReceiptItemsQueryOptions = (
  params: ProductReceiptItemsParams,
) =>
  queryOptions({
    queryKey: ['inventory-receipts', 'product-items', params],
    queryFn: () => getProductReceiptItems({ data: params }),
  });
