import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { CreateProductPage } from '@/features/products/pages/CreateProductPage';
import { unitOptionsQueryOptions } from '@/features/units/api';

export const Route = createFileRoute('/(authed)/manage_/products_/create/')({
  loader: ({ context }) =>
    context.queryClient.query({
      ...unitOptionsQueryOptions(),
      staleTime: 'static',
    }),
  component: CreateProductPage,
  pendingComponent: PagePending,
});
