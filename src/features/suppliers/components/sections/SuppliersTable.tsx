import { flexRender, useTable } from '@tanstack/react-table';
import { Building2, Plus } from 'lucide-react';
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
import { supplierColumns } from '@/features/suppliers/components/composites/SuppliersTableColumns';
import { useRoutePagination } from '@/hooks/use-route-pagination';
import { appTableFeatures } from '@/lib/table-features';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import type { Supplier } from '@/lib/types/supplier.type';
import { cn } from '@/lib/utils';

type SuppliersTableProps = {
  suppliers: Supplier[];
  pagination: PaginationMeta;
  isPending: boolean;
};

// Bảng danh sách nhà cung cấp — tự dựng useReactTable/flexRender thay vì qua một khung DataTable
// dùng chung, để mỗi trang danh sách tự do tiến hoá riêng.
export function SuppliersTable({
  suppliers,
  pagination,
  isPending,
}: SuppliersTableProps) {
  const table = useTable({
    data: suppliers,
    columns: supplierColumns,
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
      {suppliers.length === 0 ? (
        <TableEmpty
          icon={Building2}
          title="Chưa có nhà cung cấp nào"
          description="Bắt đầu bằng cách thêm nhà cung cấp đầu tiên vào danh sách của bạn."
          action={
            <RoutePermissionGate route="/manage/suppliers/create">
              <LinkButton
                to="/manage/suppliers/create"
                size="sm"
                className="text-xs"
              >
                <Plus className="size-4" />
                Thêm nhà cung cấp
              </LinkButton>
            </RoutePermissionGate>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
          <Table aria-label="Danh sách nhà cung cấp">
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
