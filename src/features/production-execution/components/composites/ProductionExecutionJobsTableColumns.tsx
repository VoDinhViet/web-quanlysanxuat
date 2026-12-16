import { createColumnHelper } from '@tanstack/react-table';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import { formatJobOperationDueDate } from '@/components/shared/composites/JobOperationDueDateCell';
import { Badge } from '@/components/ui/badge';
import {
  ProductionExecutionEvaluationBadge,
  ProductionExecutionImageCell,
  ProductionExecutionJobActionsCell,
  ProductionExecutionJobStatusBadge,
} from '@/features/production-execution/components/primitives/ProductionExecutionJobTableCells';
import type { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import { formatNcrJobMarker } from '@/lib/types/ncr.type';
import type { ProductionJobByOperation } from '@/lib/types/production-job.type';
import { PRODUCTION_OPERATION_DUE_SOON_DAYS } from '@/lib/types/production-job.type';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

// Trả ngày hết hạn (dd/MM) khi công đoạn sắp hết hạn, ngược lại null. Công đoạn `DONE` hoặc
// `OVERDUE` có trạng thái riêng nên không báo "sắp hết hạn".
function resolveDueSoonDate(job: ProductionJobByOperation): string | null {
  if (job.operationDueDate === null) return null;
  if (
    job.operationStatus !== 'NOT_STARTED' &&
    job.operationStatus !== 'NOT_DONE'
  )
    return null;

  const dueDate = parseISO(job.operationDueDate, { in: vnZone });
  const daysUntilDue = differenceInCalendarDays(dueDate, vnZone(Date.now()));
  if (daysUntilDue < 0 || daysUntilDue > PRODUCTION_OPERATION_DUE_SOON_DAYS)
    return null;

  return format(dueDate, 'dd/MM');
}

const columnHelper = createColumnHelper<
  typeof appTableFeatures,
  ProductionJobByOperation
>();

// Bảng "DANH SÁCH CÔNG VIỆC" — một dòng / (Job × công đoạn đang chọn). "Hạn hoàn thành"/"Đánh giá"/
// "Trạng thái" là của ĐÚNG công đoạn đang chọn (BE gộp qua mọi part), khác "Ngày giao" là hạn giao
// của cả đơn hàng.
export const productionExecutionJobColumns = columnHelper.columns([
  columnHelper.display({
    id: 'index',
    header: '#',
    cell: ({ row }) => row.index + 1,
    meta: { headerClassName: 'w-12 text-center', cellClassName: 'text-center' },
  }),
  columnHelper.display({
    id: 'image',
    header: 'Hình ảnh',
    meta: { headerClassName: 'w-20 text-center' },
    cell: ({ row }) => (
      <ProductionExecutionImageCell image={row.original.image} />
    ),
  }),
  columnHelper.accessor((row) => row.buyerPoNo ?? '—', {
    id: 'buyerPoNo',
    header: 'PO',
    meta: { headerClassName: 'min-w-24' },
    cell: ({ getValue, row }) => (
      <div className="flex flex-col">
        <span className="font-mono font-medium text-primary">{getValue()}</span>
        {row.original.ncrAction && (
          <span className="text-xs font-medium text-destructive">
            {formatNcrJobMarker(row.original.ncrAction)}
          </span>
        )}
      </div>
    ),
  }),
  columnHelper.accessor('jobCode', {
    header: 'JOB',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ getValue, row }) => (
      <div className="flex flex-col">
        <span className="font-mono font-medium text-primary">{getValue()}</span>
        {row.original.waitingPartCount > 0 && (
          <Badge variant="default" className="mt-1">
            <span className="size-1.5 rounded-full bg-current" />
            {row.original.waitingPartCount} chi tiết sẵn sàng
          </Badge>
        )}
      </div>
    ),
  }),
  // Chỉ hiện khi xem "Tất cả công đoạn" (ProductionExecutionJobsTable ẩn/hiện qua columnVisibility).
  columnHelper.accessor('operationName', {
    id: 'operation',
    header: 'Công đoạn',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ getValue }) => (
      <span className="font-medium text-foreground">{getValue()}</span>
    ),
  }),
  columnHelper.accessor((row) => row.item.code, {
    id: 'itemCode',
    header: 'Mã sản phẩm',
    meta: { headerClassName: 'min-w-24' },
    cell: ({ getValue }) => <span className="font-mono">{getValue()}</span>,
  }),
  columnHelper.accessor((row) => row.item.name, {
    id: 'itemName',
    header: 'Tên sản phẩm',
    meta: { headerClassName: 'min-w-40' },
  }),
  columnHelper.accessor((row) => row.item.revision, {
    id: 'revision',
    header: 'Rev',
    meta: {
      headerClassName: 'min-w-16 text-center',
      cellClassName: 'text-center font-mono',
    },
  }),
  columnHelper.accessor('quantity', {
    header: 'Số lượng',
    meta: {
      headerClassName: 'min-w-20 text-center',
      cellClassName: 'text-center tabular-nums',
    },
    cell: ({ getValue }) => `${quantityFormatter.format(getValue())} pcs`,
  }),
  columnHelper.accessor('orderDate', {
    header: 'Ngày đặt hàng',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),
  columnHelper.accessor('dueDate', {
    header: 'Ngày giao',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => formatJobOperationDueDate(getValue()),
  }),
  columnHelper.accessor('operationDueDate', {
    header: 'Hạn hoàn thành',
    meta: {
      headerClassName: 'min-w-32 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue, row }) => {
      const dueSoonDate = resolveDueSoonDate(row.original);

      if (dueSoonDate !== null) {
        return (
          <div className="flex flex-col font-medium text-warning-ink">
            <span>{formatJobOperationDueDate(getValue())}</span>
            <span className="text-xs">Hết hạn {dueSoonDate}</span>
          </div>
        );
      }

      return (
        <span
          className={
            row.original.operationStatus === 'OVERDUE'
              ? 'text-destructive'
              : undefined
          }
        >
          {formatJobOperationDueDate(getValue())}
        </span>
      );
    },
  }),
  columnHelper.accessor('operationEvaluation', {
    header: 'Đánh giá',
    meta: {
      headerClassName: 'min-w-24 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => (
      <ProductionExecutionEvaluationBadge evaluation={getValue()} />
    ),
  }),
  columnHelper.accessor('operationStatus', {
    header: 'Trạng thái',
    meta: {
      headerClassName: 'min-w-32 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => (
      <ProductionExecutionJobStatusBadge status={getValue()} />
    ),
  }),
  columnHelper.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-32 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ row }) => (
      <ProductionExecutionJobActionsCell
        productionJobId={row.original.jobId}
        operationId={row.original.operationId}
      />
    ),
  }),
]);
