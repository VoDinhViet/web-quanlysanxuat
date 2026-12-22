import { queryOptions } from '@tanstack/react-query';

import { getNgSummary } from '@/features/ng-report/api/server-functions/get-ng-summary.api';
import type { NgReportSearchSchema } from '@/features/ng-report/schemas/ng-report-search.schema';

export const ngSummaryQueryOptions = (search: NgReportSearchSchema) =>
  queryOptions({
    queryKey: ['ng-report', 'summary', search],
    queryFn: () => getNgSummary({ data: search }),
  });
