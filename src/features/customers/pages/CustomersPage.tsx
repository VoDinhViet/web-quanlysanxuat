import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { customersQueryOptions } from '@/features/customers/api/options';
import { CustomersTable } from '@/features/customers/components/sections/CustomersTable';
import { CustomersTableFilter } from '@/features/customers/components/sections/CustomersTableFilter';

export function CustomersPage() {
  // useSearch keys off the file-based route id. The loader prefetched this
  // query; it's a plain useQuery (not useSuspenseQuery) so filter/pagination
  // changes only update the table, not the whole route. The filter reads/
  // writes this same route search itself (its own useSearch/useNavigate)
  // rather than through props.
  const search = useSearch({ from: '/(authed)/manage_/customers/' });

  const customersQuery = useQuery({
    ...customersQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <CustomersTableFilter />

        {customersQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : customersQuery.isError ? (
          <TableQueryError
            error={customersQuery.error.message}
            onRetry={() => void customersQuery.refetch()}
          />
        ) : (
          <CustomersTable
            customers={customersQuery.data.data}
            pagination={customersQuery.data.pagination}
            isPending={customersQuery.isFetching}
          />
        )}
      </Surface>
    </div>
  );
}
