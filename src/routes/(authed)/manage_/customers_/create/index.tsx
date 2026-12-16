import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { customerGroupOptionsQueryOptions } from '@/features/customers/api/options';
import { CreateCustomerPage } from '@/features/customers/pages/CreateCustomerPage';

export const Route = createFileRoute('/(authed)/manage_/customers_/create/')({
  loader: ({ context }) =>
    context.queryClient.query({
      ...customerGroupOptionsQueryOptions(),
      staleTime: 'static',
    }),
  component: CreateCustomerPage,
  // The parent route.tsx already renders the real PageTitleBar and never
  // pends, so this only needs to blank the content area — not
  // LayoutPagePending's full-page header placeholder, which would stack
  // under the real one.
  pendingComponent: PagePending,
});
