import { queryOptions } from '@tanstack/react-query';

import { getNcrSummary } from '@/features/ncrs/api/server-functions/get-ncr-summary.api';
import type { NcrsSearchSchema } from '@/features/ncrs/schemas/ncrs-search.schema';

export const ncrSummaryQueryOptions = (search: NcrsSearchSchema) => {
  // The totals cover every page, so paging reuses the cached entry.
  const filters: NcrsSearchSchema = { ...search, page: 1, limit: 10 };

  return queryOptions({
    queryKey: ['ncrs', 'summary', filters],
    queryFn: () => getNcrSummary({ data: filters }),
  });
};
