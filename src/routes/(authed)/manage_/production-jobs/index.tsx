import { noop } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import {
  productionJobStatsQueryOptions,
  productionJobsQueryOptions,
} from '@/features/production-jobs/api/options';
import { ProductionJobsPage } from '@/features/production-jobs/pages/ProductionJobsPage';
import { productionJobStatsSearchSchema } from '@/features/production-jobs/schemas/production-job-stats-search.schema';
import { productionJobsSearchSchema } from '@/features/production-jobs/schemas/production-jobs-search.schema';

export const Route = createFileRoute('/(authed)/manage_/production-jobs/')({
  validateSearch: productionJobsSearchSchema,
  loader: ({ context, location }) => {
    const search = productionJobsSearchSchema.parse(location.search);
    void context.queryClient
      .query(
        productionJobStatsQueryOptions(
          productionJobStatsSearchSchema.parse(search),
        ),
      )
      .catch(noop);

    return context.queryClient.query({
      ...productionJobsQueryOptions(search),
      staleTime: 'static',
    });
  },
  component: ProductionJobsPage,
  pendingComponent: PagePending,
});
