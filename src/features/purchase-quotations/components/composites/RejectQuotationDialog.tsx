import { CloseCircle } from '@solar-icons/react';
import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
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
import { rejectPurchaseQuotation } from '@/features/purchase-quotations/api/server-functions/reject-purchase-quotation.api';
import { rejectPurchaseQuotationSchema } from '@/features/purchase-quotations/schemas/reject-purchase-quotation.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { PurchaseQuotationDetail } from '@/lib/types/purchase-quotation.type';

type RejectQuotationDialogProps = {
  purchaseQuotation: PurchaseQuotationDetail;
  trigger: ReactElement;
};

// PENDING_APPROVAL → REJECTED (sửa hoặc gửi duyệt lại được), reason required — mirrors
// RejectPurchaseRequestDialog.tsx. A Dialog (not AlertDialog) because it needs an input field.
export function RejectQuotationDialog({
  purchaseQuotation,
  trigger,
}: RejectQuotationDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        {/* The dialog unmounts content while closed, so the form (and its mutation state)
            re-mounts fresh each time the dialog opens. */}
        <RejectQuotationForm
          purchaseQuotation={purchaseQuotation}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

type RejectQuotationFormProps = {
  purchaseQuotation: PurchaseQuotationDetail;
  onClose: () => void;
};

function RejectQuotationForm({
  purchaseQuotation,
  onClose,
}: RejectQuotationFormProps) {
  const queryClient = useQueryClient();
  const rejectPurchaseQuotationFn = useServerFn(rejectPurchaseQuotation);

  const mutation = useMutation({
    mutationFn: (reason: string) =>
      rejectPurchaseQuotationFn({
        data: { purchaseQuotationId: purchaseQuotation.id, reason },
      }),
    onSuccess: async () => {
      onClose();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['purchase-quotations'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-ledger'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]);
    },
  });

  const form = useAppForm({
    defaultValues: { reason: '' },
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: rejectPurchaseQuotationSchema.pick({ reason: true }),
    },
    onSubmit: ({ value }) =>
      mutation.mutateAsync(value.reason).catch(() => undefined),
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
          <CloseCircle className="size-4 text-destructive" />
          Từ chối báo giá {purchaseQuotation.code}
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          Báo giá sẽ chuyển sang trạng thái "Đã hủy". Đây là quyết định cuối —
          không có đường quay lại, cần tạo RFQ mới nếu vẫn cần mua các vật tư
          này.
        </DialogDescription>
      </DialogHeader>

      <form.AppField name="reason">
        {(field) => (
          <field.TextareaField
            label="Lý do từ chối"
            required
            placeholder="Nhập lý do từ chối báo giá"
          />
        )}
      </form.AppField>

      {mutation.error ? (
        <p className="text-sm text-destructive">{mutation.error.message}</p>
      ) : null}

      <DialogFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={mutation.isPending}
        >
          Hủy
        </Button>
        <Button
          type="submit"
          variant="destructive"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? 'Đang xử lý...' : 'Từ chối'}
        </Button>
      </DialogFooter>
    </form>
  );
}
