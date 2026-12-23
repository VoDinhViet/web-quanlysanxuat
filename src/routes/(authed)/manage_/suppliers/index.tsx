import { noop } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { countryOptionsQueryOptions } from '@/features/countries/api';
import {
  supplierGroupOptionsQueryOptions,
  supplierStatsQueryOptions,
  suppliersQueryOptions,
} from '@/features/suppliers/api/options';
import { SuppliersPage } from '@/features/suppliers/pages/SuppliersPage';
import { suppliersSearchSchema } from '@/features/suppliers/schemas/suppliers-search.schema';

export const Route = createFileRoute('/(authed)/manage_/suppliers/')({
  validateSearch: suppliersSearchSchema,
  pendingComponent: PagePending,

  loader: ({ context, location }) => {
    void context.queryClient.query(supplierStatsQueryOptions()).catch(noop);

    return Promise.all([
      context.queryClient.query({
        ...suppliersQueryOptions(suppliersSearchSchema.parse(location.search)),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...supplierGroupOptionsQueryOptions(),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...countryOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]);
  },
  component: SuppliersPage,
});
