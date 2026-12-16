import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { departmentQueryOptions } from '@/features/departments/api/options';
import { DepartmentDetailPage } from '@/features/departments/pages/DepartmentDetailPage';

export const Route = createFileRoute(
  '/(authed)/manage_/departments_/$departmentId',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.departmentId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    context.queryClient.query({
      ...departmentQueryOptions(params.departmentId),
      staleTime: 'static',
    }),
  component: DepartmentDetailPage,
  pendingComponent: LayoutPagePending,
});
