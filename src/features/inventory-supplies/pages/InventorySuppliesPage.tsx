import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { supplyInventoryQueryOptions } from '@/features/inventory-supplies/api/options';
import { InventorySuppliesTable } from '@/features/inventory-supplies/components/sections/InventorySuppliesTable';
import { InventorySuppliesTableFilter } from '@/features/inventory-supplies/components/sections/InventorySuppliesTableFilter';

export function InventorySuppliesPage() {
  const search = useSearch({
    from: '/(authed)/manage_/inventory-supplies/',
  });

  const inventoryQuery = useQuery({
    ...supplyInventoryQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <InventorySuppliesTableFilter />

        {inventoryQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : inventoryQuery.isError ? (
          <TableQueryError
            error={inventoryQuery.error.message}
            onRetry={() => void inventoryQuery.refetch()}
          />
        ) : (
          <InventorySuppliesTable
            rows={inventoryQuery.data.data}
            pagination={inventoryQuery.data.pagination}
            isPending={inventoryQuery.isFetching}
          />
        )}
      </Surface>
    </div>
  );
}
