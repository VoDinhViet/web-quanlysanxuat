import { useSearch } from '@tanstack/react-router';
import { flexRender, useTable } from '@tanstack/react-table';
import { Archive, ClipboardList, Plus } from 'lucide-react';
import { Pagination } from '@/components/shared/composites/Pagination';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { LinkButton } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { purchaseRequestColumns } from '@/features/purchase-requests/components/composites/PurchaseRequestsTableColumns';
import { useRoutePagination } from '@/hooks/use-route-pagination';
import { appTableFeatures } from '@/lib/table-features';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import {
  type PurchaseRequest,
  PurchaseRequestArchiveState,
} from '@/lib/types/purchase-request.type';
import { cn } from '@/lib/utils';

type PurchaseRequestsTableProps = {
  rows: PurchaseRequest[];
  pagination: PaginationMeta;
  isPending: boolean;
};

// Bảng danh sách đề xuất mua hàng — tự dựng useReactTable/flexRender thay vì qua một khung
// DataTable dùng chung, để mỗi trang danh sách tự do tiến hoá riêng.
export function PurchaseRequestsTable({
  rows,
  pagination,
  isPending,
}: PurchaseRequestsTableProps) {
  const table = useTable({
    data: rows,
    columns: purchaseRequestColumns,
    features: appTableFeatures,
  });

  const { onPageChange, onPageSizeChange } = useRoutePagination();
  const search = useSearch({ from: '/(authed)/manage_/purchase-requests/' });
  const isArchivedTab =
    search.archiveState === PurchaseRequestArchiveState.ARCHIVED;

  return (
    <div
      className={cn(
        'min-w-0 flex-1 px-4 pb-4 transition-opacity lg:px-5',
        isPending && 'pointer-events-none opacity-50',
      )}
    >
      {rows.length === 0 ? (
        <TableEmpty
          icon={isArchivedTab ? Archive : ClipboardList}
          title={
            isArchivedTab
              ? 'Chưa có đề xuất nào được lưu trữ'
              : 'Chưa có đề xuất mua hàng nào'
          }
          description={
            isArchivedTab
              ? 'Đề xuất đã lưu trữ sẽ hiển thị tại đây.'
              : 'Đề xuất mua hàng sẽ hiển thị tại đây khi được tạo.'
          }
          action={
            isArchivedTab ? undefined : (
              <RoutePermissionGate route="/manage/purchase-requests/create">
                <LinkButton
                  to="/manage/purchase-requests/create"
                  size="sm"
                  className="text-xs"
                >
                  <Plus className="size-4" />
                  Tạo đề xuất mua hàng (Manual)
                </LinkButton>
              </RoutePermissionGate>
            )
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
          <Table aria-label="Danh sách đề xuất mua hàng">
            <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
              <TableRow>
                {table.getFlatHeaders().map((header) => (
                  <TableHead
                    key={header.id}
                    className={header.column.columnDef.meta?.headerClassName}
                  >
                    {!header.isPlaceholder &&
                      flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="h-14 bg-card hover:bg-muted/25"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cell.column.columnDef.meta?.cellClassName}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Pagination
        page={pagination.currentPage}
        pageSize={pagination.limit}
        total={pagination.totalRecords}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        className="pt-4"
      />
    </div>
  );
}
