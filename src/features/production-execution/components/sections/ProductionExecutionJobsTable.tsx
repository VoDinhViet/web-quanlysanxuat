import { flexRender, useTable } from '@tanstack/react-table';
import { ClipboardList } from 'lucide-react';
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
import { productionExecutionJobColumns } from '@/features/production-execution/components/composites/ProductionExecutionJobsTableColumns';
import { useRoutePagination } from '@/hooks/use-route-pagination';
import { appTableFeatures } from '@/lib/table-features';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import type { ProductionJobByOperation } from '@/lib/types/production-job.type';
import { cn } from '@/lib/utils';

type ProductionExecutionJobsTableProps = {
  rows: ProductionJobByOperation[];
  pagination: PaginationMeta;
  isPending: boolean;
  // "Tất cả công đoạn": mỗi dòng một công đoạn khác nhau nên hiện thêm cột "Công đoạn".
  showOperation: boolean;
};

// Bảng "DANH SÁCH CÔNG VIỆC" — cùng khuôn ProductionJobsTable.tsx (tự dựng useReactTable/
// flexRender, không qua khung DataTable dùng chung).
export function ProductionExecutionJobsTable({
  rows,
  pagination,
  isPending,
  showOperation,
}: ProductionExecutionJobsTableProps) {
  const table = useTable({
    data: rows,
    columns: productionExecutionJobColumns,
    features: appTableFeatures,
    state: { columnVisibility: { operation: showOperation } },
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
        <TableEmpty
          icon={ClipboardList}
          title="Chưa có công việc nào"
          description="Không có Job nào khớp công đoạn và bộ lọc hiện tại."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
          <Table aria-label="Danh sách công việc">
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
                    'h-14 bg-card hover:bg-muted/25',
                    row.original.ncrAction &&
                      '[&>td:first-child]:shadow-[inset_3px_0_0_0_var(--color-destructive)]',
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
