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

export function ProductReceiptsPage() {
  const search = useSearch({
    from: '/(authed)/manage_/finished-goods-receipts/',
  });
  const navigate = useNavigate({ from: '/manage/finished-goods-receipts/' });

  const inventoryReceiptsQuery = useQuery({
    ...inventoryReceiptsQueryOptions(search, ReceiptStockKind.PRODUCT),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <InventoryReceiptsTableFilter
          search={search}
          exportAction={
            <ExportInventoryReceiptsButton
              search={search}
              stockKind={ReceiptStockKind.PRODUCT}
              documentName="phiếu nhập kho thành phẩm"
            />
          }
          createAction={
            <RoutePermissionGate route="/manage/finished-goods-receipts/create-receipt">
              <LinkButton
                to="/manage/finished-goods-receipts/create-receipt"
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
