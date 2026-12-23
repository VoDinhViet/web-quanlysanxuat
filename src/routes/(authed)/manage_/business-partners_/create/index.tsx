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
  pendingComponent: PagePending,
});
