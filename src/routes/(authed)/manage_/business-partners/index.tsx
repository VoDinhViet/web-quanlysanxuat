import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import {
  businessPartnersQueryOptions,
  partnerGroupOptionsQueryOptions,
} from '@/features/business-partners/api/options';
import { BusinessPartnersPage } from '@/features/business-partners/pages/BusinessPartnersPage';
import { businessPartnersSearchSchema } from '@/features/business-partners/schemas/business-partners-search.schema';

export const Route = createFileRoute('/(authed)/manage_/business-partners/')({
  validateSearch: businessPartnersSearchSchema,
  // No loaderDeps: a filter/pagination navigation must not create a new route
  // match (that would re-trigger this loader and blank the outlet). The list
  // itself is read client-side in BusinessPartnersPage via useQuery instead.
  // `location.search` is already the router-validated search at runtime, but
  // LoaderFnContext types it as `{}` (loaderDeps-independent) — re-parsing it
  // is a type-safe way to recover the real shape, not an `as` cast.
  loader: ({ context, location }) =>
    Promise.all([
      context.queryClient.query({
        ...businessPartnersQueryOptions(
          businessPartnersSearchSchema.parse(location.search),
        ),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...partnerGroupOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: BusinessPartnersPage,
  // The parent route.tsx already renders the real PageTitleBar and never
  // pends, so this only needs to blank the content area — not
  // LayoutPagePending's full-page header placeholder, which would stack
  // under the real one.
  pendingComponent: PagePending,
});
