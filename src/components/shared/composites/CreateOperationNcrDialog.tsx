import { DangerTriangle } from '@solar-icons/react';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useCreateNcr } from '@/features/ncrs/api';
import { useAppForm } from '@/hooks/use-app-form';
import { decimalFormatter } from '@/lib/currency';
import type { JobOperationReportRow } from '@/lib/types/production-job.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';

type CreateOperationNcrDialogProps = {
  row: JobOperationReportRow;
  productionJobId: string;
  jobStatus: ProductionJobStatus;
};

// Raises an NCR from one Job operation. The backend derives Job, order and product from the
// operation and suspends the Job until the NCR is decided. Needs ncr:create. Same data layer
// split as JobOperationReportDialog: the mutation lives in `ncrs`.
export function CreateOperationNcrDialog({
  row,
  productionJobId,
  jobStatus,
}: CreateOperationNcrDialogProps) {
  const [open, setOpen] = useState(false);

  // The backend only takes an NCR on a Job being produced, for a node that is a product.
  const { itemId } = row.bomItem;
  const isRaisable =
    jobStatus === ProductionJobStatus.IN_PROGRESS ||
    jobStatus === ProductionJobStatus.SUSPENDED;

  if (!isRaisable || itemId === null) return null;

  return (
    <PermissionGate permission="ncr:create">
      <Dialog open={open} onOpenChange={setOpen}>
        <Tooltip>
          <TooltipTrigger
            render={
              <DialogTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    aria-label="Tạo NCR công đoạn"
                  >
                    <DangerTriangle className="size-4" />
                  </Button>
                }
              />
            }
          />
          <TooltipContent>Tạo NCR cho công đoạn</TooltipContent>
        </Tooltip>
        <DialogContent className="sm:max-w-md">
          {/* The dialog unmounts content while closed, so the form re-mounts fresh each time. */}
          <CreateOperationNcrForm
            row={row}
            itemId={itemId}
            productionJobId={productionJobId}
            onClose={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </PermissionGate>
  );
}

type CreateOperationNcrFormProps = {
  row: JobOperationReportRow;
  itemId: string;
  productionJobId: string;
  onClose: () => void;
};

function CreateOperationNcrForm({
  row,
  itemId,
  productionJobId,
  onClose,
}: CreateOperationNcrFormProps) {
  const { bomItem, operation } = row;
  const navigate = useNavigate();
  const { mutateAsync: createNcr, isPending } = useCreateNcr();

  const form = useAppForm({
    defaultValues: {
      ngQty: undefined as number | undefined,
      defectDescription: '',
    },
    onSubmit: ({ value }) =>
      createNcr({ productionJobOperationId: operation.id, itemId, ...value })
        .then(() =>
          navigate({
            to: '/manage/ncrs',
            search: { page: 1, limit: 10, productionJobId },
          }),
        )
        .catch(() => undefined),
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
        <DialogTitle className="text-base font-medium">
          Tạo NCR công đoạn {operation.name}
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          <span className="font-mono">{bomItem.code}</span> · {bomItem.name}.
          Job bị treo cho tới khi NCR được duyệt hoặc từ chối.
        </DialogDescription>
      </DialogHeader>

      <form.AppField name="ngQty">
        {(field) => (
          <field.NumberField
            label="SL hàng lỗi"
            placeholder={decimalFormatter.format(operation.rejectedQuantity)}
            description="Để trống: lấy toàn bộ NG của công đoạn chưa lập NCR"
          />
        )}
      </form.AppField>

      <form.AppField name="defectDescription">
        {(field) => (
          <field.TextareaField
            label="Mô tả lỗi"
            placeholder="Hiện tượng lỗi quan sát được"
            maxLength={1000}
          />
        )}
      </form.AppField>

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
          {isPending ? 'Đang tạo...' : 'Tạo NCR'}
        </Button>
      </DialogFooter>
    </form>
  );
}
