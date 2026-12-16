import { flexRender, useTable } from '@tanstack/react-table';
import { FileText } from 'lucide-react';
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
import { purchaseQuotationsColumns } from '@/features/purchase-quotations/components/composites/PurchaseQuotationsTableColumns';
import { useRoutePagination } from '@/hooks/use-route-pagination';
import { appTableFeatures } from '@/lib/table-features';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import type { PurchaseQuotationRow } from '@/lib/types/purchase-quotation.type';
import { cn } from '@/lib/utils';

type PurchaseQuotationsTableProps = {
  rows: PurchaseQuotationRow[];
  pagination: PaginationMeta;
  isPending: boolean;
};

// Bảng danh sách báo giá NCC — tự dựng useReactTable/flexRender thay vì qua một khung DataTable
// dùng chung, để mỗi trang danh sách tự do tiến hoá riêng.
export function PurchaseQuotationsTable({
  rows,
  pagination,
  isPending,
}: PurchaseQuotationsTableProps) {
  const table = useTable({
    data: rows,
    columns: purchaseQuotationsColumns,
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
        <TableEmpty
          icon={FileText}
          title="Chưa có báo giá nào"
          description="Báo giá NCC sẽ hiển thị tại đây sau khi được tạo từ đề xuất mua hàng đã duyệt."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
          <Table aria-label="Danh sách báo giá">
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
