import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { ngSummaryQueryOptions } from '@/features/ng-report/api/options/ng-summary.options';
import { NgReportPage } from '@/features/ng-report/pages/NgReportPage';
import { ngReportSearchSchema } from '@/features/ng-report/schemas/ng-report-search.schema';

export const Route = createFileRoute('/(authed)/manage_/ng-report/')({
  validateSearch: ngReportSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...ngSummaryQueryOptions(ngReportSearchSchema.parse(location.search)),
      staleTime: 'static',
    }),
  component: NgReportPage,
  pendingComponent: PagePending,
});
