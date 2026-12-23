import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { departmentOptionsQueryOptions } from '@/features/departments/api';
import { CreateUserPage } from '@/features/users/pages/CreateUserPage';

export const Route = createFileRoute('/(authed)/manage_/users_/create/')({
  loader: ({ context }) =>
    context.queryClient.query({
      ...departmentOptionsQueryOptions(),
      staleTime: 'static',
    }),
  component: CreateUserPage,
  pendingComponent: PagePending,
});
