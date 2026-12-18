import { useQuery } from '@tanstack/react-query';
import {
  createColumnHelper,
  flexRender,
  useTable,
} from '@tanstack/react-table';
import { differenceInDays, format, parseISO } from 'date-fns';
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
import { jobDueDateQueryOptions } from '@/features/reports/api';
import { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import {
  ProductionJobStatus,
  productionJobStatusLabels,
} from '@/lib/types/production-job.type';
import type { JobDueDate } from '@/lib/types/report.type';
import { cn } from '@/lib/utils';

const productionJobStatusStyles: Record<ProductionJobStatus, string> = {
  [ProductionJobStatus.PENDING]: 'bg-muted text-muted-foreground',
  [ProductionJobStatus.IN_PROGRESS]: 'bg-info-soft text-info-ink',
  [ProductionJobStatus.SUSPENDED]: 'bg-destructive/10 text-destructive',
  [ProductionJobStatus.WAITING_QC]: 'bg-info-soft text-info-ink',
  [ProductionJobStatus.WAITING_DELIVERY]: 'bg-warning-soft text-warning-ink',
  [ProductionJobStatus.COMPLETED]: 'bg-success/15 text-success',
};

function daysSinceDueDate(dueDate: string): number {
  return Math.max(
    0,
    differenceInDays(vnZone(Date.now()), parseISO(dueDate, { in: vnZone })),
  );
}

const columnHelper = createColumnHelper<typeof appTableFeatures, JobDueDate>();

const columns = columnHelper.columns([
  columnHelper.accessor('code', {
    header: 'Job',
    meta: { cellClassName: 'text-xs font-medium' },
  }),
  columnHelper.accessor('orderCode', {
    header: 'SO',
    meta: { cellClassName: 'text-xs' },
  }),
  columnHelper.accessor('dueDate', {
    header: 'Ngày giao',
    meta: { cellClassName: 'text-xs' },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),
  columnHelper.display({
    id: 'daysSinceDueDate',
    header: 'Trễ hạn',
    meta: { cellClassName: 'text-xs text-destructive' },
    cell: ({ row }) => `${daysSinceDueDate(row.original.dueDate)} ngày`,
  }),
  columnHelper.accessor('status', {
    header: 'Trạng thái',
    cell: ({ getValue }) => {
      const status = getValue();

      return (
        <Badge variant="outline" className={productionJobStatusStyles[status]}>
          {productionJobStatusLabels[status]}
        </Badge>
      );
    },
  }),
]);

export function ManageJobDueDateTable() {
  const query = useQuery(jobDueDateQueryOptions());
  const table = useTable({
    data: query.data ?? [],
    columns,
    features: appTableFeatures,
  });

  if (query.isPending) {
    return <Skeleton className="h-64 rounded-lg" />;
  }

  const rows = table.getRowModel().rows;

  return (
    <div className="flex flex-col gap-3 rounded-lg bg-card p-4 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ManageCardTitle>Job trễ hạn</ManageCardTitle>
      </div>
      <div className={cn(query.isFetching && 'opacity-60 transition-opacity')}>
        <Table
          aria-label="Job trễ hạn"
          className="[&_td]:border-r-0 [&_td]:py-2 [&_td]:first:pl-4 [&_td]:last:pr-4 [&_th]:border-r-0 [&_th]:first:pl-4 [&_th]:last:pr-4"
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
                      query.isError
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
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <ManageCardLink label="Xem tất cả →" to="/manage/production-jobs" />
    </div>
  );
}
