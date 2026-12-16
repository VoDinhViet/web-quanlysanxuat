import { flexRender, useTable } from '@tanstack/react-table';
import { Boxes } from 'lucide-react';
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
import { inventoryProductsColumns } from '@/features/inventory-products/components/composites/InventoryProductsTableColumns';
import { useRoutePagination } from '@/hooks/use-route-pagination';
import { appTableFeatures } from '@/lib/table-features';
import type { ProductInventoryItem } from '@/lib/types/inventory-product.type';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import { cn } from '@/lib/utils';

type InventoryProductsTableProps = {
  rows: ProductInventoryItem[];
  pagination: PaginationMeta;
  isPending: boolean;
};

// Bảng tồn kho thành phẩm — tự dựng useReactTable/flexRender thay vì qua một khung DataTable dùng
// chung, để mỗi trang danh sách tự do tiến hoá riêng.
export function InventoryProductsTable({
  rows,
  pagination,
  isPending,
}: InventoryProductsTableProps) {
  const table = useTable({
    data: rows,
    columns: inventoryProductsColumns,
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
          icon={Boxes}
          title="Chưa có thành phẩm nào trong kho"
          description="Dữ liệu tồn kho thành phẩm sẽ hiển thị khi có kết quả nhập kho thành phẩm."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
          <Table aria-label="Danh sách thành phẩm trong kho">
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
