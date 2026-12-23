import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { rolesQueryOptions } from '@/features/roles/api/options';
import { RolesPage } from '@/features/roles/pages/RolesPage';

export const Route = createFileRoute('/(authed)/manage_/roles/')({
  loader: ({ context }) =>
    context.queryClient.query({ ...rolesQueryOptions(), staleTime: 'static' }),
  component: RolesPage,
  pendingComponent: PagePending,
});
