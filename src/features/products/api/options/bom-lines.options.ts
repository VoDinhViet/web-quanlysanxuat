import { queryOptions } from '@tanstack/react-query';

import { getBomLines } from '@/features/products/api/server-functions/get-bom-lines.api';

export const bomLinesQueryOptions = (productId: string) =>
  queryOptions({
    queryKey: ['items', 'detail', productId, 'bom'],
    queryFn: () => getBomLines({ data: { productId } }),
  });
