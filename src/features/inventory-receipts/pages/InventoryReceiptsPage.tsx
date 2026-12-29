import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { Surface } from '@/components/shared/layouts/Surface';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { LinkButton } from '@/components/ui/button';
import { inventoryReceiptsQueryOptions } from '@/features/inventory-receipts/api/options';
import { ExportInventoryReceiptsButton } from '@/features/inventory-receipts/components/composites/ExportInventoryReceiptsButton';
import { InventoryReceiptLegend } from '@/features/inventory-receipts/components/primitives/InventoryReceiptLegend';
import { InventoryReceiptsTable } from '@/features/inventory-receipts/components/sections/InventoryReceiptsTable';
import { InventoryReceiptsTableFilter } from '@/features/inventory-receipts/components/sections/InventoryReceiptsTableFilter';
import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

export function InventoryReceiptsPage() {
  const search = useSearch({ from: '/(authed)/manage_/inventory-receipts/' });
  const navigate = useNavigate({ from: '/manage/inventory-receipts/' });

  const inventoryReceiptsQuery = useQuery({
    ...inventoryReceiptsQueryOptions(search, ReceiptStockKind.SUPPLY),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <InventoryReceiptsTableFilter
          search={search}
          showBillingStatus
          exportAction={
            <ExportInventoryReceiptsButton
              search={search}
              stockKind={ReceiptStockKind.SUPPLY}
              documentName="phiếu nhập kho vật tư"
            />
          }
          createAction={
            <RoutePermissionGate route="/manage/inventory-receipts/create-receipt">
              <LinkButton
                to="/manage/inventory-receipts/create-receipt"
                search={{ lane: 'po' }}
                className="text-xs"
              >
                <Plus className="size-3.5" />
                Tạo phiếu nhập
              </LinkButton>
            </RoutePermissionGate>
          }
          onSearchChange={(filters, replace) =>
            void navigate({
              search: (prev) => ({ ...prev, ...filters, page: 1 }),
              replace,
            })
          }
        />

        {inventoryReceiptsQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : inventoryReceiptsQuery.isError ? (
          <TableQueryError
            error={inventoryReceiptsQuery.error.message}
            onRetry={() => void inventoryReceiptsQuery.refetch()}
          />
        ) : (
          <InventoryReceiptsTable
            showBillingStatus
            rows={inventoryReceiptsQuery.data.data}
            pagination={inventoryReceiptsQuery.data.pagination}
            isPending={inventoryReceiptsQuery.isFetching}
          />
        )}
      </Surface>

      <InventoryReceiptLegend />
    </div>
  );
}
