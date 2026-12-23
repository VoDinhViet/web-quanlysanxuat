import { format, parseISO } from 'date-fns';
import { LockKeyhole, LockKeyholeOpen } from 'lucide-react';

import { CloseJobOperationDialog } from '@/components/shared/composites/CloseJobOperationDialog';
import { ReopenJobOperationDialog } from '@/components/shared/composites/ReopenJobOperationDialog';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { vnZone } from '@/lib/time';
import { OperationType } from '@/lib/types/operation.type';
import type {
  JobOperationReportRow,
  ProductionJobOperation,
} from '@/lib/types/production-job.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';
import { canStopWaitingForGoods } from '@/lib/utils';

type JobOperationManualCloseActionProps = {
  row: JobOperationReportRow;
  jobStatus: ProductionJobStatus;
};

export function JobOperationManualCloseAction({
  row,
  jobStatus,
}: JobOperationManualCloseActionProps) {
  const { operation } = row;

  const isWaitingQc = jobStatus === ProductionJobStatus.WAITING_QC;
  if (jobStatus !== ProductionJobStatus.IN_PROGRESS && !isWaitingQc) {
    return null;
  }
  if (operation.manualClosedAt !== null) return null;
  if (
    isWaitingQc &&
    (operation.type !== OperationType.OUTSOURCE ||
      operation.inputQuantity === null)
  ) {
    return null;
  }
  if (operation.completedDate !== null && !canStopWaitingForGoods(operation)) {
    return null;
  }

  return (
    <PermissionGate permission="production-execution:close">
      <CloseJobOperationDialog
        row={row}
        trigger={
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="border-warning/60 text-warning-ink hover:bg-warning-soft hover:text-warning-ink"
          >
            <LockKeyhole className="size-3.5" />
            Đóng
          </Button>
        }
      />
    </PermissionGate>
  );
}

export function JobOperationManualCloseBadge({
  operation,
}: {
  operation: ProductionJobOperation;
}) {
  if (operation.manualClosedAt === null) return null;

  return (
    <Badge variant="warning">
      <LockKeyhole className="size-3" />
      Đóng tay
    </Badge>
  );
}

export function JobOperationManualCloseNote({
  operation,
  jobStatus,
}: {
  operation: ProductionJobOperation;
  jobStatus: ProductionJobStatus;
}) {
  if (operation.manualClosedAt === null) return null;

  const closedAt = format(
    parseISO(operation.manualClosedAt, { in: vnZone }),
    'dd/MM/yyyy HH:mm',
  );

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-2 whitespace-normal">
        <LockKeyhole className="size-3.5 shrink-0 text-warning-ink" />
        <p className="min-w-0 text-sm text-foreground">
          <span className="font-medium">Đóng tay vì:</span>{' '}
          {operation.manualCloseReason ?? 'đạt mức yêu cầu'}
          <span className="ml-2 text-xs text-muted-foreground">
            {operation.manualClosedBy?.fullName ?? 'Không rõ người đóng'} ·{' '}
            {closedAt}
          </span>
        </p>
      </div>
      {jobStatus === ProductionJobStatus.IN_PROGRESS && (
        <PermissionGate permission="production-execution:close">
          <ReopenJobOperationDialog
            operation={operation}
            trigger={
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="shrink-0 border-warning/60 text-warning-ink hover:bg-warning-soft hover:text-warning-ink"
              >
                <LockKeyholeOpen className="size-3.5" />
                Mở lại
              </Button>
            }
          />
        </PermissionGate>
      )}
    </div>
  );
}

export function JobOperationRejectedOverBadge({
  operation,
}: {
  operation: ProductionJobOperation;
}) {
  if (!operation.isRejectedOverAllowance) return null;

  return <Badge variant="warning">NG vượt mức</Badge>;
}
