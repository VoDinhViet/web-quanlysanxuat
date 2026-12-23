import { revalidateLogic } from '@tanstack/react-form';
import { LockKeyhole } from 'lucide-react';
import type { ReactElement } from 'react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useCloseJobOperation } from '@/features/production-jobs/api';
import { useAppForm } from '@/hooks/use-app-form';
import { closeJobOperationSchema } from '@/lib/close-job-operation.schema';
import { decimalFormatter } from '@/lib/currency';
import type { JobOperationReportRow } from '@/lib/types/production-job.type';
import {
  canCloseWithoutReason,
  canStopWaitingForGoods,
  cn,
  getRequiredQuantity,
  roundDecimal,
} from '@/lib/utils';

type CloseJobOperationDialogProps = {
  row: JobOperationReportRow;
  trigger: ReactElement;
};

export function CloseJobOperationDialog({
  row,
  trigger,
}: CloseJobOperationDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        <CloseJobOperationForm row={row} onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

type CloseJobOperationFormProps = {
  row: JobOperationReportRow;
  onClose: () => void;
};

function CloseJobOperationForm({ row, onClose }: CloseJobOperationFormProps) {
  const { bomItem, operation } = row;
  const {
    mutateAsync: closeOperation,
    isPending,
    error,
  } = useCloseJobOperation();
  const isStoppingLateGoods = canStopWaitingForGoods(operation);
  const isReasonRequired =
    isStoppingLateGoods || !canCloseWithoutReason(operation);
  let closeNotice =
    'Đã làm hết SL công đoạn trước chuyển sang. Đóng công đoạn thì không nhập báo cáo thêm được cho tới khi mở lại.';
  if (isStoppingLateGoods) {
    closeNotice =
      'Công đoạn đã đạt mức yêu cầu. Đóng để Job không chờ phần hàng còn ở nhà gia công nữa.';
  } else if (isReasonRequired) {
    closeNotice =
      'Công đoạn sẽ được tính là hoàn thành dù chưa đủ SL đạt, và không nhập báo cáo thêm được cho tới khi mở lại.';
  }
  const form = useAppForm({
    defaultValues: { jobOperationId: operation.id, reason: '' },
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: closeJobOperationSchema.refine(
        (value) => !isReasonRequired || Boolean(value.reason),
        {
          error: 'Vui lòng nhập lý do đóng công đoạn',
          path: ['reason'],
        },
      ),
    },
    onSubmit: ({ value }) =>
      closeOperation(value, { onSuccess: onClose }).catch(() => undefined),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        form.handleSubmit();
      }}
      noValidate
      className="flex flex-col gap-5"
    >
      <DialogHeader className="gap-1">
        <DialogTitle className="flex items-center gap-2 text-base font-medium">
          <LockKeyhole className="size-4 text-muted-foreground" />
          Đóng công đoạn {operation.name}
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          <span className="font-mono">{bomItem.code}</span> · {bomItem.name}
        </DialogDescription>
      </DialogHeader>

      <QuantityProgress operation={operation} />

      <p className="text-xs leading-normal text-muted-foreground">
        {closeNotice}
      </p>

      {isReasonRequired && (
        <form.AppField name="reason">
          {(field) => (
            <field.TextareaField
              label="Lý do đóng công đoạn"
              required
              placeholder="Ví dụ: hết phôi, SL còn thiếu không làm tiếp"
            />
          )}
        </form.AppField>
      )}

      {error ? (
        <p className="text-sm text-destructive">{error.message}</p>
      ) : null}

      <DialogFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isPending}
        >
          Hủy
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Đang xử lý...' : 'Đóng công đoạn'}
        </Button>
      </DialogFooter>
    </form>
  );
}

function QuantityProgress({
  operation,
}: {
  operation: JobOperationReportRow['operation'];
}) {
  const { plannedQuantity, completedQuantity, rejectedQuantity } = operation;
  const requiredQuantity =
    getRequiredQuantity(operation) ?? operation.plannedQuantity;
  const shortfall = roundDecimal(
    Math.max(requiredQuantity - completedQuantity, 0),
  );
  let completedPercent = 0;
  let rejectedPercent = 0;
  if (requiredQuantity > 0) {
    completedPercent = Math.min(
      (completedQuantity / requiredQuantity) * 100,
      100,
    );
    rejectedPercent = Math.min(
      (rejectedQuantity / requiredQuantity) * 100,
      100 - completedPercent,
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-foreground">
        Còn thiếu{' '}
        <span
          className={cn(
            'font-semibold tabular-nums',
            shortfall > 0 && 'text-destructive',
          )}
        >
          {decimalFormatter.format(shortfall)}
        </span>{' '}
        / {decimalFormatter.format(requiredQuantity)}
        {requiredQuantity === plannedQuantity && ' theo kế hoạch'}
        {requiredQuantity !== plannedQuantity &&
          ` (kế hoạch ${decimalFormatter.format(plannedQuantity)}, cho phép NG ${decimalFormatter.format(plannedQuantity - requiredQuantity)})`}
      </p>
      <div className="flex h-2 overflow-hidden rounded-full bg-muted">
        <div className="bg-success" style={{ width: `${completedPercent}%` }} />
        <div
          className="bg-destructive"
          style={{ width: `${rejectedPercent}%` }}
        />
      </div>
      <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <QuantityLegend
          label="Đạt"
          value={completedQuantity}
          dotClassName="bg-success"
        />
        <QuantityLegend
          label="NG"
          value={rejectedQuantity}
          dotClassName="bg-destructive"
        />
      </dl>
    </div>
  );
}

function QuantityLegend({
  label,
  value,
  dotClassName,
}: {
  label: string;
  value: number;
  dotClassName: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn('size-2 rounded-full', dotClassName)} />
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground tabular-nums">
        {decimalFormatter.format(value)}
      </dd>
    </div>
  );
}
