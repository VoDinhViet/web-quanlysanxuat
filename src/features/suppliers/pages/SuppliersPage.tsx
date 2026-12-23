import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { suppliersQueryOptions } from '@/features/suppliers/api/options';
import { SupplierStatCards } from '@/features/suppliers/components/sections/SupplierStatCards';
import { SuppliersTable } from '@/features/suppliers/components/sections/SuppliersTable';
import { SuppliersTableFilter } from '@/features/suppliers/components/sections/SuppliersTableFilter';

export function SuppliersPage() {
  const search = useSearch({ from: '/(authed)/manage_/suppliers/' });

  const suppliersQuery = useQuery({
    ...suppliersQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <SupplierStatCards />

      <Surface contentClassName="min-h-[calc(100svh-19rem)]">
        <SuppliersTableFilter />

        {suppliersQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : suppliersQuery.isError ? (
          <TableQueryError
            error={suppliersQuery.error.message}
            onRetry={() => void suppliersQuery.refetch()}
          />
        ) : (
          <SuppliersTable
            suppliers={suppliersQuery.data.data}
            pagination={suppliersQuery.data.pagination}
            isPending={suppliersQuery.isFetching}
          />
        )}
      </Surface>
    </div>
  );
}
