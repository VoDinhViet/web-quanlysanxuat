import { flexRender, useTable } from '@tanstack/react-table';
import { Plus, UserRound } from 'lucide-react';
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
import { userColumns } from '@/features/users/components/composites/UsersTableColumns';
import { useRoutePagination } from '@/hooks/use-route-pagination';
import { appTableFeatures } from '@/lib/table-features';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import type { UserListItem } from '@/lib/types/user.type';
import { cn } from '@/lib/utils';

type UsersTableProps = {
  rows: UserListItem[];
  pagination: PaginationMeta;
  isPending: boolean;
};

// Bảng danh sách nhân sự — tự dựng useReactTable/flexRender thay vì qua một khung DataTable dùng
// chung, để mỗi trang danh sách tự do tiến hoá riêng.
export function UsersTable({ rows, pagination, isPending }: UsersTableProps) {
  const table = useTable({
    data: rows,
    columns: userColumns,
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
          icon={UserRound}
          title="Chưa có nhân sự nào"
          description="Bắt đầu bằng cách thêm nhân sự đầu tiên vào hệ thống."
          action={
            <RoutePermissionGate route="/manage/users/create">
              <LinkButton
                to="/manage/users/create"
                size="sm"
                className="text-xs"
              >
                <Plus className="size-4" />
                Thêm nhân sự
              </LinkButton>
            </RoutePermissionGate>
          }
        />
      ) : (
        // Bảng rộng nhất tràn màn 1440px khi mở sidebar, phải cuộn ngang bên trong card.
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
          <Table aria-label="Danh sách nhân sự">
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
