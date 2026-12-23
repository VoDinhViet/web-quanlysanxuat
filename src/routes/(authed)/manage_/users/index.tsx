import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { usersQueryOptions } from '@/features/users/api/options';
import { UsersPage } from '@/features/users/pages/UsersPage';
import { usersSearchSchema } from '@/features/users/schemas/users-search.schema';

export const Route = createFileRoute('/(authed)/manage_/users/')({
  validateSearch: usersSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...usersQueryOptions(usersSearchSchema.parse(location.search)),
      staleTime: 'static',
    }),
  component: UsersPage,
  pendingComponent: PagePending,
});
