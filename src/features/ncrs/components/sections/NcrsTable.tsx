import { flexRender, useTable } from '@tanstack/react-table';
import { ShieldAlert } from 'lucide-react';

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
import { ncrColumns } from '@/features/ncrs/components/composites/NcrsTableColumns';
import { useRoutePagination } from '@/hooks/use-route-pagination';
import { appTableFeatures } from '@/lib/table-features';
import type { Ncr, NcrSummary } from '@/lib/types/ncr.type';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import { cn } from '@/lib/utils';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

type NcrsTableProps = {
  ncrs: Ncr[];
  pagination: PaginationMeta;
  summary: NcrSummary | undefined;
  isPending: boolean;
};

export function NcrsTable({
  ncrs,
  pagination,
  summary,
  isPending,
}: NcrsTableProps) {
  const table = useTable({
    data: ncrs,
    columns: ncrColumns,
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
      {ncrs.length === 0 ? (
        <TableEmpty
          icon={ShieldAlert}
          title="Chưa có phiếu NCR nào"
          description="NCR được sinh tự động khi OQC sàng lọc có hàng NG, hoặc tạo tay cho lỗi nội bộ / khách hàng phản hồi."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg bg-card shadow-card">
          <Table aria-label="Danh sách NCR">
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

      {/* Totals cover every NCR matching the filters, not only the current page. */}
      {summary && summary.count > 0 && (
        <p className="pt-3 text-right text-xs text-muted-foreground">
          Tổng:{' '}
          <span className="font-semibold text-foreground">
            {quantityFormatter.format(summary.count)}
          </span>{' '}
          phiếu · SL lỗi:{' '}
          <span className="font-semibold text-foreground">
            {quantityFormatter.format(summary.totalNgQty)}
          </span>
        </p>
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
