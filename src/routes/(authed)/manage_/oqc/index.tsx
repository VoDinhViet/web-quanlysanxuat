import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { oqcsQueryOptions } from '@/features/oqc/api/options';
import { OqcPage } from '@/features/oqc/pages/OqcPage';
import { oqcSearchSchema } from '@/features/oqc/schemas/oqc-search.schema';

export const Route = createFileRoute('/(authed)/manage_/oqc/')({
  validateSearch: oqcSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...oqcsQueryOptions(oqcSearchSchema.parse(location.search)),
      staleTime: 'static',
    }),
  component: OqcPage,
  pendingComponent: PagePending,
});
