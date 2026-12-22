import { flexRender, useTable } from '@tanstack/react-table';
import { ArrowDownToLine } from 'lucide-react';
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
import { inventoryReceiptsColumns } from '@/features/inventory-receipts/components/composites/InventoryReceiptsTableColumns';
import { useRoutePagination } from '@/hooks/use-route-pagination';
import { appTableFeatures } from '@/lib/table-features';
import type { InventoryReceipt } from '@/lib/types/inventory-receipt.type';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import { cn } from '@/lib/utils';

type InventoryReceiptsTableProps = {
  rows: InventoryReceipt[];
  pagination: PaginationMeta;
  isPending: boolean;
  // Only material receipts are paid through payment requests.
  showBillingStatus?: boolean;
};

// Bảng danh sách phiếu nhập kho — tự dựng useReactTable/flexRender thay vì qua một khung DataTable
// dùng chung, để mỗi trang danh sách tự do tiến hoá riêng.
export function InventoryReceiptsTable({
  rows,
  pagination,
  isPending,
  showBillingStatus = false,
}: InventoryReceiptsTableProps) {
  const table = useTable({
    data: rows,
    columns: inventoryReceiptsColumns,
    getRowId: (inventoryReceipt) => inventoryReceipt.id,
    features: appTableFeatures,
    state: { columnVisibility: { billingStatus: showBillingStatus } },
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
          icon={ArrowDownToLine}
          title="Chưa có phiếu nhập kho nào"
          description="Phiếu nhập kho sẽ hiển thị tại đây sau khi được lập từ PO, hàng trả hoặc nhập khác."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
          <Table aria-label="Danh sách phiếu nhập kho">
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
