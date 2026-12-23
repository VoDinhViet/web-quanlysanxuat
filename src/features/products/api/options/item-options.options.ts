import { queryOptions } from '@tanstack/react-query';

import { getItemOptions } from '@/features/products/api/server-functions/get-item-options.api';

type ItemOptionsFilter = {
  q: string;
  type?: 'FG' | 'SUPPLY';
};

export const itemOptionsQueryOptions = (filter: ItemOptionsFilter) =>
  queryOptions({
    queryKey: ['items', 'options', filter],
    queryFn: () => getItemOptions({ data: filter }),
    staleTime: 5 * 60_000,
  });
