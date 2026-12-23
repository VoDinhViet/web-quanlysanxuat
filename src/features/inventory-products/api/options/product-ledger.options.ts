import { queryOptions } from '@tanstack/react-query';

import { getProductLedger } from '@/features/inventory-products/api/server-functions/get-product-ledger.api';

export type ProductLedgerSearch = {
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
};

export const productLedgerQueryOptions = (
  itemId: string,
  search: ProductLedgerSearch,
) =>
  queryOptions({
    queryKey: ['inventory-products', 'ledger', itemId, search],
    staleTime: 0,
    queryFn: () => getProductLedger({ data: { itemId, ...search } }),
  });
