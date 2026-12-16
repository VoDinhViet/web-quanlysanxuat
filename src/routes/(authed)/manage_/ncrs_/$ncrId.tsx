import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { ncrQueryOptions } from '@/features/ncrs/api/options';
import { NcrDetailPage } from '@/features/ncrs/pages/NcrDetailPage';

export const Route = createFileRoute('/(authed)/manage_/ncrs_/$ncrId')({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.ncrId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    context.queryClient.query({
      ...ncrQueryOptions(params.ncrId),
      staleTime: 'static',
    }),
  component: NcrDetailPage,
  pendingComponent: LayoutPagePending,
});
