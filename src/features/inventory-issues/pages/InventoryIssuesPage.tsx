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

// Material issues only: SALES issues (delivery orders) live on the finished-goods issues page.
export function InventoryIssuesPage() {
  const search = useSearch({ from: '/(authed)/manage_/inventory-issues/' });
  const navigate = useNavigate({ from: '/manage/inventory-issues/' });

  const inventoryIssuesQuery = useQuery({
    ...inventoryIssuesQueryOptions({
      ...search,
      excludeIssueType: InventoryIssueType.SALES,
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
              params={{ ...search, excludeIssueType: InventoryIssueType.SALES }}
              documentName="phiếu xuất kho vật tư"
            />
          }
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
