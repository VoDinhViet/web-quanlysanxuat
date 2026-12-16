import { flexRender, useTable } from '@tanstack/react-table';
import { Factory } from 'lucide-react';
import { useMemo } from 'react';
import { Pagination } from '@/components/shared/composites/Pagination';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { buildProductionJobColumns } from '@/features/production-jobs/components/composites/ProductionJobsTableColumns';
import { useRoutePagination } from '@/hooks/use-route-pagination';
import { appTableFeatures } from '@/lib/table-features';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import type { ProductionJob } from '@/lib/types/production-job.type';
import { cn } from '@/lib/utils';

type ProductionJobsTableProps = {
  rows: ProductionJob[];
  pagination: PaginationMeta;
  isPending: boolean;
  selectedJobIds: Set<string>;
  selectedCustomerId: string | undefined;
  onToggleJob: (job: ProductionJob) => void;
  onToggleAll: (checked: boolean) => void;
};

// Bảng danh sách Job — tự dựng useReactTable/flexRender thay vì qua một khung DataTable dùng
// chung, để mỗi trang danh sách tự do tiến hoá riêng.
export function ProductionJobsTable({
  rows,
  pagination,
  isPending,
  selectedJobIds,
  selectedCustomerId,
  onToggleJob,
  onToggleAll,
}: ProductionJobsTableProps) {
  // Nút "chọn tất cả" áp cho khách hàng đang khoá, hoặc khách hàng của Job đầu tiên trên trang.
  const targetCustomerId =
    selectedCustomerId ??
    rows.find((row) => row.customer !== null)?.customer?.id;
  const selectableRows = rows.filter(
    (row) => row.customer?.id === targetCustomerId,
  );
  const allChecked =
    selectableRows.length > 0 &&
    selectableRows.every((row) => selectedJobIds.has(row.id));
  const isIndeterminate =
    !allChecked && selectableRows.some((row) => selectedJobIds.has(row.id));

  const columns = useMemo(
    () =>
      buildProductionJobColumns({
        selectedJobIds,
        onToggleJob,
        onToggleAll,
        allChecked,
        isIndeterminate,
        selectedCustomerId,
        hasSelectableRows: selectableRows.length > 0,
      }),
    [
      selectedJobIds,
      onToggleJob,
      onToggleAll,
      allChecked,
      isIndeterminate,
      selectedCustomerId,
      selectableRows.length,
    ],
  );

  const table = useTable({
    data: rows,
    columns,
    features: appTableFeatures,
  });

  const { onPageChange, onPageSizeChange } = useRoutePagination();

  return (
    <div
      className={cn(
        'min-w-0 flex-1 px-4 pb-4 transition-opacity lg:px-5',
        isPending && 'pointer-events-none opacity-50',
      )}
    >
      {rows.length === 0 ? (
        // No action button — a Job is created automatically when its LSX
        // (production order) is approved, never by hand from this screen.
        <TableEmpty
          icon={Factory}
          title="Chưa có Job nào"
          description="Job được tạo tự động khi Lệnh sản xuất (LSX) được duyệt."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
          <Table aria-label="Danh sách Job">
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
                  className={cn(
                    'h-14 bg-card transition-colors hover:bg-muted/25',
                    row.original.ncrAction &&
                      '[&>td:first-child]:shadow-[inset_3px_0_0_0_var(--color-destructive)]',
                    selectedJobIds.has(row.original.id) &&
                      'bg-primary/[0.04] hover:bg-primary/[0.08]',
                    selectedCustomerId !== undefined &&
                      row.original.customer?.id !== selectedCustomerId &&
                      'opacity-45',
                  )}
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
