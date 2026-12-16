import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { suppliesQueryOptions } from '@/features/supplies/api/options';
import { SuppliesTable } from '@/features/supplies/components/sections/SuppliesTable';
import { SuppliesTableFilter } from '@/features/supplies/components/sections/SuppliesTableFilter';

export function SuppliesPage() {
  // useSearch keys off the file-based route id. The loader prefetched this
  // query; it's a plain useQuery (not useSuspenseQuery) so filter/pagination
  // changes only update the table, not the whole route. The filter reads/
  // writes this same route search itself (its own useSearch/useNavigate) and
  // fetches its own reference options, rather than through props.
  const search = useSearch({ from: '/(authed)/manage_/supplies/' });

  const suppliesQuery = useQuery({
    ...suppliesQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <SuppliesTableFilter />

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
