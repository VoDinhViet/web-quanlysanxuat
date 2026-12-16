import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { businessPartnersQueryOptions } from '@/features/business-partners/api';
import { itemCategoryOptionsQueryOptions } from '@/features/item-categories/api';
import { suppliesQueryOptions } from '@/features/supplies/api/options';
import { SuppliesPage } from '@/features/supplies/pages/SuppliesPage';
import { suppliesSearchSchema } from '@/features/supplies/schemas/supplies-search.schema';

export const Route = createFileRoute('/(authed)/manage_/supplies/')({
  validateSearch: suppliesSearchSchema,
  // No loaderDeps: a filter/pagination navigation must not create a new route
  // match (that would re-trigger this loader and blank the outlet). The list
  // itself is read client-side in SuppliesPage via useQuery instead.
  // `location.search` is already the router-validated search at runtime, but
  // LoaderFnContext types it as `{}` (loaderDeps-independent) — re-parsing it
  // is a type-safe way to recover the real shape, not an `as` cast.
  loader: ({ context, location }) =>
    Promise.all([
      context.queryClient.query({
        ...suppliesQueryOptions(suppliesSearchSchema.parse(location.search)),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...businessPartnersQueryOptions({ page: 1, limit: 20 }),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...itemCategoryOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: SuppliesPage,
  // The parent route.tsx already renders the real PageTitleBar and never
  // pends, so this only needs to blank the content area — not
  // LayoutPagePending's full-page header placeholder, which would stack
  // under the real one.
  pendingComponent: PagePending,
});
