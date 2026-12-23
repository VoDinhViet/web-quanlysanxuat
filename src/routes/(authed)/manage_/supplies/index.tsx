import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { itemCategoryOptionsQueryOptions } from '@/features/item-categories/api';
import { suppliesQueryOptions } from '@/features/supplies/api/options';
import { SuppliesPage } from '@/features/supplies/pages/SuppliesPage';
import { suppliesSearchSchema } from '@/features/supplies/schemas/supplies-search.schema';

export const Route = createFileRoute('/(authed)/manage_/supplies/')({
  validateSearch: suppliesSearchSchema,
  loader: ({ context, location }) =>
    Promise.all([
      context.queryClient.query({
        ...suppliesQueryOptions(suppliesSearchSchema.parse(location.search)),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...itemCategoryOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: SuppliesPage,
  pendingComponent: PagePending,
});
