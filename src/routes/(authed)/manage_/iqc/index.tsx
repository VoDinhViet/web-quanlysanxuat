import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import {
  iqcStatsQueryOptions,
  iqcsQueryOptions,
} from '@/features/iqc/api/options';
import { IqcPage } from '@/features/iqc/pages/IqcPage';
import { iqcSearchSchema } from '@/features/iqc/schemas/iqc-search.schema';
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';

export const Route = createFileRoute('/(authed)/manage_/iqc/')({
  validateSearch: iqcSearchSchema,
  loader: ({ context, location }) =>
    Promise.all([
      context.queryClient.query({
        ...iqcsQueryOptions(iqcSearchSchema.parse(location.search)),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...iqcStatsQueryOptions(),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...supplierOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: IqcPage,
  pendingComponent: PagePending,
});
