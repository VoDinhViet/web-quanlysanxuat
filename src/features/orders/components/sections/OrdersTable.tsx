import { flexRender, useTable } from '@tanstack/react-table';
import { ClipboardList } from 'lucide-react';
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
import { buildOrderColumns } from '@/features/orders/components/composites/OrdersTableColumns';
import { useRoutePagination } from '@/hooks/use-route-pagination';
import { appTableFeatures } from '@/lib/table-features';
import type { Order } from '@/lib/types/order.type';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import { cn } from '@/lib/utils';

type OrdersTableProps = {
  rows: Order[];
  pagination: PaginationMeta;
  isPending: boolean;
  selectedOrderIds?: Set<string>;
  onToggleOrder?: (orderId: string) => void;
  onToggleAll?: (checked: boolean) => void;
};

// Bảng danh sách đơn hàng — tự dựng useReactTable/flexRender thay vì qua một khung DataTable dùng
// chung, để mỗi trang danh sách tự do tiến hoá riêng. Bổ sung hỗ trợ tích chọn dòng để xuất biểu mẫu
// theo nghiệp vụ exportOrdersSummaryPdf.
export function OrdersTable({
  rows,
  pagination,
  isPending,
  selectedOrderIds = new Set(),
  onToggleOrder = () => {},
  onToggleAll = () => {},
}: OrdersTableProps) {
  const allChecked =
    rows.length > 0 && rows.every((row) => selectedOrderIds.has(row.id));

  const isIndeterminate =
    !allChecked && rows.some((row) => selectedOrderIds.has(row.id));

  const columns = useMemo(
    () =>
      buildOrderColumns({
        selectedOrderIds,
        onToggleOrder,
        onToggleAll,
        allChecked,
        isIndeterminate,
      }),
    [selectedOrderIds, onToggleOrder, onToggleAll, allChecked, isIndeterminate],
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
        <TableEmpty
          icon={ClipboardList}
          title="Chưa có đơn hàng nào"
          description="Đơn hàng sẽ xuất hiện ở đây sau khi được tạo."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card shadow-2xs">
          <Table aria-label="Danh sách đơn hàng">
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
              {table.getRowModel().rows.map((row) => {
                const isSelected = selectedOrderIds.has(row.original.id);
                return (
                  <TableRow
                    key={row.id}
                    className={cn(
                      'h-14 bg-card transition-colors hover:bg-muted/25',
                      isSelected && 'bg-primary/[0.04] hover:bg-primary/[0.08]',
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
                );
              })}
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
