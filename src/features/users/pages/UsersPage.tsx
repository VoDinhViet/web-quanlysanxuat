import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { usersQueryOptions } from '@/features/users/api/options';
import { UsersTable } from '@/features/users/components/sections/UsersTable';
import { UsersTableFilter } from '@/features/users/components/sections/UsersTableFilter';

export function UsersPage() {
  const search = useSearch({ from: '/(authed)/manage_/users/' });
  const usersQuery = useQuery({
    ...usersQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <UsersTableFilter
          totalRecords={usersQuery.data?.pagination.totalRecords ?? 0}
        />

        {usersQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : usersQuery.isError ? (
          <TableQueryError
            error={usersQuery.error.message}
            onRetry={() => void usersQuery.refetch()}
          />
        ) : (
          <UsersTable
            rows={usersQuery.data.data}
            pagination={usersQuery.data.pagination}
            isPending={usersQuery.isFetching}
          />
        )}
      </Surface>
    </div>
  );
}
