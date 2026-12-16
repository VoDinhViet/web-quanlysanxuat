import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { itemCategoryOptionsQueryOptions } from '@/features/item-categories/api';
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';
import { supplyQueryOptions } from '@/features/supplies/api/options';
import { UpdateSupplyPage } from '@/features/supplies/pages/UpdateSupplyPage';
import { unitOptionsQueryOptions } from '@/features/units/api';

export const Route = createFileRoute(
  '/(authed)/manage_/supplies_/$supplyId/update',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.supplyId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.query({
        ...supplyQueryOptions(params.supplyId),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...unitOptionsQueryOptions(),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...itemCategoryOptionsQueryOptions(),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...supplierOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: UpdateSupplyPage,
  pendingComponent: LayoutPagePending,
});
