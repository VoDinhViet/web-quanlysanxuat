import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { productLedgerQueryOptions } from '@/features/inventory-products/api/options';
import { InventoryProductLedgerTable } from '@/features/inventory-products/components/composites/InventoryProductLedgerTable';

type InventoryProductLedgerTabProps = {
  itemId: string;
};

export function InventoryProductLedgerTab({
  itemId,
}: InventoryProductLedgerTabProps) {
  const search = useSearch({
    from: '/(authed)/manage_/inventory-products_/$itemId',
  });

  const page = search.page ?? 1;
  const limit = search.limit ?? 10;

  const ledgerQuery = useQuery({
    ...productLedgerQueryOptions(itemId, {
      page,
      limit,
      startDate: search.startDate,
      endDate: search.endDate,
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex min-w-0 flex-col pt-4">
      {ledgerQuery.isPending ? (
        <TableQueryLoading rows={limit} />
      ) : ledgerQuery.isError ? (
        <TableQueryError
          error={ledgerQuery.error.message}
          onRetry={() => void ledgerQuery.refetch()}
        />
      ) : (
        <InventoryProductLedgerTable
          rows={ledgerQuery.data.data}
          pagination={ledgerQuery.data.pagination}
          isPending={ledgerQuery.isFetching}
        />
      )}
    </div>
  );
}
