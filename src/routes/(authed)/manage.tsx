import { noop } from '@tanstack/react-query';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { upcomingDeliveriesQueryOptions } from '@/features/manage/hooks/use-upcoming-deliveries';
import { ManagePage } from '@/features/manage/pages/ManagePage';
import { manageSearchSchema } from '@/features/manage/schemas/manage-search.schema';
import {
  jobDueDateQueryOptions,
  outsourcingOrderDueDateQueryOptions,
  productionProgressQueryOptions,
  qcPassRateQueryOptions,
  reportAlertsQueryOptions,
  reportStatsQueryOptions,
} from '@/features/reports/api';
import { hasPermission } from '@/lib/permissions';
import { firstReadableRoute } from '@/lib/route-permissions';

export const Route = createFileRoute('/(authed)/manage')({
  validateSearch: manageSearchSchema,
  ssr: 'data-only',
  beforeLoad: ({ context }) => {
    if (hasPermission(context.permissions, 'reports:read')) {
      return;
    }
    const href = firstReadableRoute(context.permissions);
    if (href) {
      throw redirect({ href });
    }
  },
  loader: ({ context, location }) => {
    void context.queryClient.query(reportStatsQueryOptions()).catch(noop);
    void context.queryClient.query(reportAlertsQueryOptions()).catch(noop);
    void context.queryClient
      .query(
        productionProgressQueryOptions(
          manageSearchSchema.parse(location.search),
        ),
      )
      .catch(noop);
    void context.queryClient
      .query(upcomingDeliveriesQueryOptions())
      .catch(noop);
    void context.queryClient
      .query(outsourcingOrderDueDateQueryOptions())
      .catch(noop);
    void context.queryClient.query(jobDueDateQueryOptions()).catch(noop);
    void context.queryClient.query(qcPassRateQueryOptions()).catch(noop);
  },
  component: ManagePage,
});
