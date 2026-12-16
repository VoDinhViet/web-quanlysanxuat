import {
  createColumnHelper,
  flexRender,
  useTable,
} from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ManageCardLink } from '@/features/manage/components/primitives/ManageCardLink';
import { ManageCardTitle } from '@/features/manage/components/primitives/ManageCardTitle';
import { useUpcomingDeliveries } from '@/features/manage/hooks/use-upcoming-deliveries';
import { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import type { OutboundOrder } from '@/lib/types/outbound-order.type';
import { outboundOrderStatusLabels } from '@/lib/types/outbound-order.type';

const columnHelper = createColumnHelper<
  typeof appTableFeatures,
  OutboundOrder
>();

const columns = columnHelper.columns([
  columnHelper.accessor('code', {
    header: 'DO',
    meta: { cellClassName: 'text-xs font-medium' },
  }),
  columnHelper.accessor((row) => row.customer.name, {
    id: 'customer',
    header: 'Khách hàng',
    meta: { cellClassName: 'max-w-20 truncate text-xs' },
  }),
  columnHelper.accessor('fulfillmentDate', {
    header: 'Ngày giao',
    meta: { cellClassName: 'text-xs' },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),
  columnHelper.accessor('status', {
    header: 'Trạng thái',
    cell: ({ getValue }) => (
      <Badge
        variant="outline"
        className="max-w-24 truncate bg-info-soft text-info-ink"
      >
        {outboundOrderStatusLabels[getValue()]}
      </Badge>
    ),
  }),
]);

export function ManageUpcomingDeliveriesTable() {
  const upcomingDeliveries = useUpcomingDeliveries();
  const table = useTable({
    data: upcomingDeliveries.top5,
    columns,
    features: appTableFeatures,
  });

  if (upcomingDeliveries.isPending) {
    return <Skeleton className="h-64 rounded-lg" />;
  }

  const rows = table.getRowModel().rows;

  return (
    <div className="flex flex-col gap-3 rounded-lg bg-card p-4 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ManageCardTitle>DO sắp giao</ManageCardTitle>
      </div>
      <Table
        aria-label="DO sắp giao"
        className="[&_td]:border-r-0 [&_td]:px-1 [&_td]:py-2 [&_td]:first:pl-4 [&_td]:last:pr-4 [&_th]:border-r-0 [&_th]:px-1 [&_th]:first:pl-4 [&_th]:last:pr-4"
      >
        <TableHeader className="bg-transparent [&>tr]:hover:bg-transparent">
          <TableRow>
            {table.getFlatHeaders().map((header) => (
              <TableHead
                key={header.id}
                className="text-xs font-normal tracking-normal text-muted-foreground"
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
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length}>
                <TableEmpty
                  colSpan={columns.length}
                  title={
                    upcomingDeliveries.isError
                      ? 'Không tải được dữ liệu'
                      : 'Chưa có dữ liệu'
                  }
                />
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cell.column.columnDef.meta?.cellClassName}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <ManageCardLink label="Xem tất cả →" to="/manage/outbound-orders" />
    </div>
  );
}
