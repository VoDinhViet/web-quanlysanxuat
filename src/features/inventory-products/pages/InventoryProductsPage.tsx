import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { inventoryProductsQueryOptions } from '@/features/inventory-products/api/options';
import { InventoryProductLegend } from '@/features/inventory-products/components/primitives/InventoryProductLegend';
import { InventoryProductsTable } from '@/features/inventory-products/components/sections/InventoryProductsTable';
import { InventoryProductsTableFilter } from '@/features/inventory-products/components/sections/InventoryProductsTableFilter';

export function InventoryProductsPage() {
  const search = useSearch({ from: '/(authed)/manage_/inventory-products/' });

  const inventoryProductsQuery = useQuery({
    ...inventoryProductsQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <InventoryProductsTableFilter />

        {inventoryProductsQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : inventoryProductsQuery.isError ? (
          <TableQueryError
            error={inventoryProductsQuery.error.message}
            onRetry={() => void inventoryProductsQuery.refetch()}
          />
        ) : (
          <InventoryProductsTable
            rows={inventoryProductsQuery.data.data}
            pagination={inventoryProductsQuery.data.pagination}
            isPending={inventoryProductsQuery.isFetching}
          />
        )}
      </Surface>

      <InventoryProductLegend />
    </div>
  );
}
