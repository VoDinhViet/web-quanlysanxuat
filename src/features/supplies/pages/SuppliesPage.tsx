import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { suppliesQueryOptions } from '@/features/supplies/api/options';
import { SuppliesTable } from '@/features/supplies/components/sections/SuppliesTable';
import { SuppliesTableFilter } from '@/features/supplies/components/sections/SuppliesTableFilter';

export function SuppliesPage() {
  const search = useSearch({ from: '/(authed)/manage_/supplies/' });

  const suppliesQuery = useQuery({
    ...suppliesQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <SuppliesTableFilter
          totalRecords={suppliesQuery.data?.pagination.totalRecords ?? 0}
        />

        {suppliesQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : suppliesQuery.isError ? (
          <TableQueryError
            error={suppliesQuery.error.message}
            onRetry={() => void suppliesQuery.refetch()}
          />
        ) : (
          <SuppliesTable
            rows={suppliesQuery.data.data}
            pagination={suppliesQuery.data.pagination}
            isPending={suppliesQuery.isFetching}
          />
        )}
      </Surface>
    </div>
  );
}
