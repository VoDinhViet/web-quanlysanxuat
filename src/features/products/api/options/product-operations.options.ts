import { queryOptions } from '@tanstack/react-query';

import { getProductOperations } from '@/features/products/api/server-functions/get-product-operations.api';

// Under the product's detail key, so `invalidateQueries({ queryKey: ['items'] })` covers it.
export const productOperationsQueryOptions = (productId: string) =>
  queryOptions({
    queryKey: ['items', 'detail', productId, 'operations'],
    queryFn: async () => {
      const response = await getProductOperations({ data: { productId } });
      return response.data;
    },
  });
