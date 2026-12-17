import { queryOptions } from '@tanstack/react-query';

import { getProductsUsingItem } from '@/features/products/api/server-functions/get-products-using-item.api';

export const productsUsingItemQueryOptions = (itemId: string) =>
  queryOptions({
    queryKey: ['items', 'detail', itemId, 'used-in'],
    queryFn: () => getProductsUsingItem({ data: { itemId } }),
  });
