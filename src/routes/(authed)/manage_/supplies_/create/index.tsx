import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { itemCategoryOptionsQueryOptions } from '@/features/item-categories/api';
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';
import { CreateSupplyPage } from '@/features/supplies/pages/CreateSupplyPage';
import { unitOptionsQueryOptions } from '@/features/units/api';

export const Route = createFileRoute('/(authed)/manage_/supplies_/create/')({
  loader: ({ context }) =>
    Promise.all([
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
  component: CreateSupplyPage,
  pendingComponent: PagePending,
});
