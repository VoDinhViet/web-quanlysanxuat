import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { departmentsQueryOptions } from '@/features/departments/api/options';
import { DepartmentsPage } from '@/features/departments/pages/DepartmentsPage';
import { departmentsSearchSchema } from '@/features/departments/schemas/departments-search.schema';

export const Route = createFileRoute('/(authed)/manage_/departments/')({
  validateSearch: departmentsSearchSchema,
  loader: ({ context, location }) => {
    return context.queryClient.query({
      ...departmentsQueryOptions(
        departmentsSearchSchema.parse(location.search),
      ),
      staleTime: 'static',
    });
  },
  component: DepartmentsPage,
  pendingComponent: PagePending,
});
