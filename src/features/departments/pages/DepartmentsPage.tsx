import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { departmentsQueryOptions } from '@/features/departments/api/options';
import { DepartmentsTable } from '@/features/departments/components/sections/DepartmentsTable';
import { DepartmentsTableFilter } from '@/features/departments/components/sections/DepartmentsTableFilter';

export function DepartmentsPage() {
  const search = useSearch({ from: '/(authed)/manage_/departments/' });

  const departmentsQuery = useQuery({
    ...departmentsQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-19rem)]">
        <DepartmentsTableFilter />

        {departmentsQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : departmentsQuery.isError ? (
          <TableQueryError
            error={departmentsQuery.error.message}
            onRetry={() => void departmentsQuery.refetch()}
          />
        ) : (
          <DepartmentsTable
            departments={departmentsQuery.data.data}
            pagination={departmentsQuery.data.pagination}
            isPending={departmentsQuery.isFetching}
          />
        )}
      </Surface>
    </div>
  );
}
