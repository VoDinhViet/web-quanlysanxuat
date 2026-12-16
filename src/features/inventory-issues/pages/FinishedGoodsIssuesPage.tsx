import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { inventoryIssuesQueryOptions } from '@/features/inventory-issues/api/options';
import { ExportInventoryIssuesButton } from '@/features/inventory-issues/components/composites/ExportInventoryIssuesButton';
import { InventoryIssuesLegend } from '@/features/inventory-issues/components/primitives/InventoryIssuesLegend';
import { InventoryIssuesTable } from '@/features/inventory-issues/components/sections/InventoryIssuesTable';
import { InventoryIssuesTableFilter } from '@/features/inventory-issues/components/sections/InventoryIssuesTableFilter';
import { InventoryIssueType } from '@/lib/types/inventory-issue.type';

// Same list as the issues page, pinned to SALES issues: the ones created when a delivery order
// is approved and posted by the warehouse.
export function FinishedGoodsIssuesPage() {
  const search = useSearch({
    from: '/(authed)/manage_/finished-goods-issues/',
  });
  const navigate = useNavigate({ from: '/manage/finished-goods-issues/' });

  const inventoryIssuesQuery = useQuery({
    ...inventoryIssuesQueryOptions({
      ...search,
      issueType: InventoryIssueType.SALES,
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <InventoryIssuesTableFilter
          search={search}
          exportAction={
            <ExportInventoryIssuesButton
              params={{ ...search, issueType: InventoryIssueType.SALES }}
              documentName="phiếu xuất kho thành phẩm"
            />
          }
          showIssueType={false}
          onSearchChange={(filters, replace) =>
            void navigate({
              search: (prev) => ({ ...prev, ...filters, page: 1 }),
              replace,
            })
          }
        />

        {inventoryIssuesQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : inventoryIssuesQuery.isError ? (
          <TableQueryError
            error={inventoryIssuesQuery.error.message}
            onRetry={() => void inventoryIssuesQuery.refetch()}
          />
        ) : (
          <InventoryIssuesTable
            rows={inventoryIssuesQuery.data.data}
            pagination={inventoryIssuesQuery.data.pagination}
            isPending={inventoryIssuesQuery.isFetching}
          />
        )}
      </Surface>

      <InventoryIssuesLegend />
    </div>
  );
}
