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
import { getRequiredQuantity, roundDecimal } from '@/lib/utils';

type CloseJobOperationDialogProps = {
  row: JobOperationReportRow;
  trigger: ReactElement;
};

// Needs production-execution:close. A Dialog (not AlertDialog) because a legacy Job needs a
// reason; an NG-threshold Job (inputQuantity set) only confirms.
// Same data layer split as JobOperationReportDialog: the mutation lives in `production-jobs`.
export function CloseJobOperationDialog({
  row,
  trigger,
}: CloseJobOperationDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        {/* The dialog unmounts content while closed, so the form re-mounts fresh each time. */}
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
  const isThresholdRule = getRequiredQuantity(operation) !== null;
  const shortfall = roundDecimal(
    Math.max(operation.plannedQuantity - operation.completedQuantity, 0),
  );

  const form = useAppForm({
    defaultValues: { jobOperationId: operation.id, reason: '' },
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: closeJobOperationSchema.refine(
        (value) => isThresholdRule || Boolean(value.reason),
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
          <span className="font-mono">{bomItem.code}</span> · {bomItem.name}.
          {isThresholdRule
            ? 'SL đạt đã chạm mức yêu cầu. Đóng để công đoạn được tính là hoàn thành, không nhập báo cáo thêm được cho tới khi mở lại.'
            : 'Công đoạn được tính là hoàn thành dù chưa đủ SL đạt, không nhập báo cáo thêm được cho tới khi mở lại.'}
        </DialogDescription>
      </DialogHeader>

      <dl className="grid grid-cols-4 gap-2 rounded-md border border-border/60 bg-muted/20 p-3 text-center text-xs">
        <QuantityStat label="Kế hoạch" value={operation.plannedQuantity} />
        <QuantityStat label="Đạt" value={operation.completedQuantity} />
        <QuantityStat label="NG" value={operation.rejectedQuantity} />
        {operation.inputQuantity === null ? (
          <QuantityStat label="Thiếu" value={shortfall} isEmphasized />
        ) : (
          <QuantityStat label="Đầu vào" value={operation.inputQuantity} />
        )}
      </dl>

      {!isThresholdRule && (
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

function QuantityStat({
  label,
  value,
  isEmphasized = false,
}: {
  label: string;
  value: number;
  isEmphasized?: boolean;
}) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={
          isEmphasized
            ? 'font-semibold text-destructive tabular-nums'
            : 'font-medium text-foreground tabular-nums'
        }
      >
        {decimalFormatter.format(value)}
      </dd>
    </div>
  );
}
