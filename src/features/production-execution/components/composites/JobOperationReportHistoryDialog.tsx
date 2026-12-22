import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import type { PageSize } from '@/components/shared/composites/Pagination';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { jobOperationReportsQueryOptions } from '@/features/production-execution/api/options';
import { ProductionExecutionReportHistoryTable } from '@/features/production-execution/components/sections/ProductionExecutionReportHistoryTable';
import type { PartRow } from '@/features/production-execution/constants/production-execution-parts';
import { decimalFormatter } from '@/lib/currency';
import { formatCodeRevision } from '@/lib/utils';

type JobOperationReportHistoryDialogProps = {
  productionJobId: string;
  row: PartRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Report history of one part at the selected operation. */
export function JobOperationReportHistoryDialog({
  productionJobId,
  row,
  open,
  onOpenChange,
}: JobOperationReportHistoryDialogProps) {
  const { bomItem, operation } = row;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader className="gap-1">
          <DialogTitle className="text-base">{bomItem.name}</DialogTitle>
          <DialogDescription className="text-xs">
            <span className="font-mono">
              {formatCodeRevision(bomItem.code, bomItem.revision)}
            </span>{' '}
            · Công đoạn: {operation.name}
          </DialogDescription>
        </DialogHeader>
        <JobOperationReportHistory
          productionJobId={productionJobId}
          row={row}
        />
      </DialogContent>
    </Dialog>
  );
}

// Mounted only while the dialog is open: the query waits for it and paging starts over each time.
function JobOperationReportHistory({
  productionJobId,
  row,
}: {
  productionJobId: string;
  row: PartRow;
}) {
  const { operation } = row;
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const { data, isPending, isError, error, refetch } = useQuery(
    jobOperationReportsQueryOptions({
      productionJobId,
      jobOperationId: operation.id,
      page,
      limit: pageSize,
    }),
  );

  return (
    <div className="min-w-0 space-y-3">
      <dl className="grid grid-cols-3 gap-2">
        <HistoryTotal
          label="Tổng SL đạt"
          value={decimalFormatter.format(operation.completedQuantity)}
        />
        <HistoryTotal
          label="Tổng SL không đạt"
          value={decimalFormatter.format(operation.rejectedQuantity)}
        />
        <HistoryTotal
          label="Số lượt báo cáo"
          value={data?.pagination.totalRecords ?? '—'}
        />
      </dl>
      <ProductionExecutionReportHistoryTable
        reports={data?.data ?? []}
        pagination={data?.pagination}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        isPending={isPending}
        isError={isError}
        error={error?.message}
        onRetry={() => void refetch()}
      />
    </div>
  );
}

function HistoryTotal({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-lg bg-muted/60 px-3 py-2">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="font-semibold text-base tabular-nums">{value}</dd>
    </div>
  );
}
