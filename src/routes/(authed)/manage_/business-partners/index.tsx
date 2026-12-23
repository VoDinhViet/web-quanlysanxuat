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
  pendingComponent: PagePending,
});
