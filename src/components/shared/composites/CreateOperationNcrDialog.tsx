import { useNavigate } from '@tanstack/react-router';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useCreateNcr } from '@/features/ncrs/api';
import { useAppForm } from '@/hooks/use-app-form';
import { decimalFormatter } from '@/lib/currency';
import type { JobOperationReportRow } from '@/lib/types/production-job.type';

type CreateOperationNcrDialogProps = {
  row: JobOperationReportRow;
  productionJobId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CreateOperationNcrDialog({
  row,
  productionJobId,
  open,
  onOpenChange,
}: CreateOperationNcrDialogProps) {
  const { itemId } = row.bomItem;

  if (itemId === null) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <CreateOperationNcrForm
          row={row}
          itemId={itemId}
          productionJobId={productionJobId}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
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
