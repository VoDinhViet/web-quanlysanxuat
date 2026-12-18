import { format, parseISO } from 'date-fns';
import { LockKeyhole, LockKeyholeOpen } from 'lucide-react';

import { CloseJobOperationDialog } from '@/components/shared/composites/CloseJobOperationDialog';
import { ReopenJobOperationDialog } from '@/components/shared/composites/ReopenJobOperationDialog';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { vnZone } from '@/lib/time';
import type {
  JobOperationReportRow,
  ProductionJobOperation,
} from '@/lib/types/production-job.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';
import { hasReachedRequiredQuantity } from '@/lib/utils';

type JobOperationManualCloseActionProps = {
  row: JobOperationReportRow;
  jobStatus: ProductionJobStatus;
};

// "Đóng" while the operation is still open; reopening a hand-closed one is in the note. Shown
// only on an in-progress Job and for production-execution:close. On an NG-threshold Job the
// button stays disabled until the good quantity reaches the required quantity.
export function JobOperationManualCloseAction({
  row,
  jobStatus,
}: JobOperationManualCloseActionProps) {
  const { operation } = row;

  if (jobStatus !== ProductionJobStatus.IN_PROGRESS) return null;

  if (operation.manualClosedAt !== null || operation.completedDate !== null) {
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
            disabled={!hasReachedRequiredQuantity(operation)}
            title={
              hasReachedRequiredQuantity(operation)
                ? undefined
                : 'SL đạt chưa chạm mức yêu cầu của công đoạn'
            }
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

// Short marker for an operation closed by hand, for tables without a status column; the full story
// is JobOperationManualCloseNote.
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

// Banner for an operation closed by hand: lock, reason, who and when, with "Mở lại" on the right
// because it undoes exactly this closing. Callers put it in a full-width row right below the
// operation, so the table's columns stay untouched.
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
    <div className="flex items-center justify-between gap-4 border-warning border-l-4 pl-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning-ink">
          <LockKeyhole className="size-4" />
        </span>
        <div className="min-w-0 whitespace-normal">
          <p className="text-sm text-foreground">
            <span className="font-semibold">Đóng tay vì:</span>{' '}
            {operation.manualCloseReason ?? 'đạt mức yêu cầu'}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {operation.manualClosedBy?.fullName ?? 'Không rõ người đóng'} đóng
            lúc {closedAt}
          </p>
        </div>
      </div>
      {jobStatus === ProductionJobStatus.IN_PROGRESS && (
        <PermissionGate permission="production-execution:close">
          <ReopenJobOperationDialog
            operation={operation}
            trigger={
              <Button
                type="button"
                className="shrink-0 border-transparent bg-warning font-semibold text-white hover:bg-warning/85"
              >
                <LockKeyholeOpen className="size-4" />
                Mở lại
              </Button>
            }
          />
        </PermissionGate>
      )}
    </div>
  );
}

// NG went past the production order's allowance — a warning only.
export function JobOperationRejectedOverBadge({
  operation,
}: {
  operation: ProductionJobOperation;
}) {
  if (!operation.isRejectedOverAllowance) return null;

  return <Badge variant="warning">NG vượt mức</Badge>;
}
