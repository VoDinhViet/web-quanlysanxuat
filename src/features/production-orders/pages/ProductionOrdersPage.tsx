import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { productionOrdersQueryOptions } from '@/features/production-orders/api/options';
import { ProductionOrdersTable } from '@/features/production-orders/components/sections/ProductionOrdersTable';
import { ProductionOrdersTableFilter } from '@/features/production-orders/components/sections/ProductionOrdersTableFilter';

export function ProductionOrdersPage() {
  const search = useSearch({ from: '/(authed)/manage_/production-orders/' });

  const productionOrdersQuery = useQuery({
    ...productionOrdersQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <ProductionOrdersTableFilter
          totalRecords={
            productionOrdersQuery.data?.pagination.totalRecords ?? 0
          }
        />

        {productionOrdersQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : productionOrdersQuery.isError ? (
          <TableQueryError
            error={productionOrdersQuery.error.message}
            onRetry={() => void productionOrdersQuery.refetch()}
          />
        ) : (
          <ProductionOrdersTable
            rows={productionOrdersQuery.data.data}
            pagination={productionOrdersQuery.data.pagination}
            isPending={productionOrdersQuery.isFetching}
            status={search.status}
          />
        )}
      </Surface>
    </div>
  );
}
