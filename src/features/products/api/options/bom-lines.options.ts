import { queryOptions } from '@tanstack/react-query';

import { getBomLines } from '@/features/products/api/server-functions/get-bom-lines.api';

// Under the product's detail key, so `invalidateQueries({ queryKey: ['items'] })` covers it. A
// nested product reads its own lines through the same factory.
export const bomLinesQueryOptions = (productId: string) =>
  queryOptions({
    queryKey: ['items', 'detail', productId, 'bom'],
    queryFn: () => getBomLines({ data: { productId } }),
  });
