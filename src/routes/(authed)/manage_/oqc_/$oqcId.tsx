import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { oqcQueryOptions } from '@/features/oqc/api/options';
import { OqcDetailPage } from '@/features/oqc/pages/OqcDetailPage';

export const Route = createFileRoute('/(authed)/manage_/oqc_/$oqcId')({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.oqcId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    context.queryClient.query({
      ...oqcQueryOptions(params.oqcId),
      staleTime: 'static',
    }),
  component: OqcDetailPage,
  pendingComponent: LayoutPagePending,
});
