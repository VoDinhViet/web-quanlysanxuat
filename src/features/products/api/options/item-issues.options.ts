import { queryOptions } from '@tanstack/react-query';

import { getItemIssues } from '@/features/products/api/server-functions/get-item-issues.api';

type ItemIssuesSearch = {
  page?: number;
  limit?: number;
  q?: string;
};

export const itemIssuesQueryOptions = (
  itemId: string,
  search: ItemIssuesSearch,
) =>
  queryOptions({
    queryKey: ['items', 'detail', itemId, 'issues', search],
    queryFn: () => getItemIssues({ data: { itemId, ...search } }),
  });
