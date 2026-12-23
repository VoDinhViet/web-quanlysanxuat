import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { departmentOptionsQueryOptions } from '@/features/departments/api';
import { positionOptionsQueryOptions } from '@/features/positions/api';
import { userQueryOptions } from '@/features/users/api/options';
import { UpdateUserPage } from '@/features/users/pages/UpdateUserPage';

export const Route = createFileRoute('/(authed)/manage_/users_/$userId/update')(
  {
    beforeLoad: ({ params }) => {
      if (!z.uuid().safeParse(params.userId).success) throw notFound();
    },
    loader: async ({ context, params }) => {
      const user = await context.queryClient.query({
        ...userQueryOptions(params.userId),
        staleTime: 'static',
      });

      await Promise.all([
        context.queryClient.query({
          ...departmentOptionsQueryOptions(),
          staleTime: 'static',
        }),
        context.queryClient.query({
          ...positionOptionsQueryOptions(user.department.id),
          staleTime: 'static',
        }),
      ]);
    },
    component: UpdateUserPage,
    pendingComponent: LayoutPagePending,
  },
);
