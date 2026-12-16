import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { partnerGroupOptionsQueryOptions } from '@/features/business-partners/api/options';
import { CreateBusinessPartnerPage } from '@/features/business-partners/pages/CreateBusinessPartnerPage';

export const Route = createFileRoute(
  '/(authed)/manage_/business-partners_/create/',
)({
  loader: ({ context }) =>
    context.queryClient.query({
      ...partnerGroupOptionsQueryOptions(),
      staleTime: 'static',
    }),
  component: CreateBusinessPartnerPage,
  // The parent route.tsx already renders the real PageTitleBar and never
  // pends, so this only needs to blank the content area — not
  // LayoutPagePending's full-page header placeholder, which would stack
  // under the real one.
  pendingComponent: PagePending,
});
