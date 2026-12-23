import { queryOptions } from '@tanstack/react-query';

import { getInventoryIssues } from '@/features/inventory-issues/api/server-functions/get-inventory-issues.api';
import type { InventoryIssuesSearchSchema } from '@/features/inventory-issues/schemas/inventory-issues-search.schema';
import type { InventoryIssueType } from '@/lib/types/inventory-issue.type';

export const inventoryIssuesQueryOptions = (
  search: InventoryIssuesSearchSchema & {
    excludeIssueType?: InventoryIssueType;
  },
) =>
  queryOptions({
    queryKey: ['inventory-issues', 'list', search],
    queryFn: () => getInventoryIssues({ data: search }),
  });
