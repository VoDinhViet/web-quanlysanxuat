import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import {
  businessPartnerQueryOptions,
  partnerGroupOptionsQueryOptions,
} from '@/features/business-partners/api/options';
import { UpdateBusinessPartnerPage } from '@/features/business-partners/pages/UpdateBusinessPartnerPage';

export const Route = createFileRoute(
  '/(authed)/manage_/business-partners_/$partnerId/update',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.partnerId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.query({
        ...businessPartnerQueryOptions(params.partnerId),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...partnerGroupOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: UpdateBusinessPartnerPage,
  pendingComponent: LayoutPagePending,
});
