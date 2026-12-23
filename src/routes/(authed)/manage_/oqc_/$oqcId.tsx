import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { oqcQueryOptions } from '@/features/oqc/api/options';
import { OqcDetailPage } from '@/features/oqc/pages/OqcDetailPage';
import { itemQueryOptions } from '@/features/products/api';

export const Route = createFileRoute('/(authed)/manage_/oqc_/$oqcId')({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.oqcId).success) throw notFound();
  },
  loader: async ({ context, params }) => {
    const oqc = await context.queryClient.query({
      ...oqcQueryOptions(params.oqcId),
      staleTime: 'static',
    });

    await context.queryClient.query({
      ...itemQueryOptions(oqc.item.id),
      staleTime: 'static',
    });
  },
  component: OqcDetailPage,
  pendingComponent: LayoutPagePending,
});
