import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Archive } from 'lucide-react';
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
import { archivePurchaseRequest } from '@/features/purchase-requests/api/server-functions/archive-purchase-request.api';
import { archivePurchaseRequestSchema } from '@/features/purchase-requests/schemas/archive-purchase-request.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { PurchaseRequestRef } from '@/lib/types/purchase-request.type';

type ArchivePurchaseRequestDialogProps = {
  purchaseRequest: PurchaseRequestRef;
  // An approved request also marks its unfinished lines "Không mua", which the text must say.
  isApproved: boolean;
  trigger: ReactElement;
};

// Reason required, purchase-requests:approve. A Dialog (not AlertDialog) because it needs an input
// field, same split as RejectPurchaseRequestDialog.tsx.
export function ArchivePurchaseRequestDialog({
  purchaseRequest,
  isApproved,
  trigger,
}: ArchivePurchaseRequestDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        {/* The dialog unmounts content while closed, so the form (and its mutation state)
            re-mounts fresh each time the dialog opens. */}
        <ArchivePurchaseRequestForm
          purchaseRequest={purchaseRequest}
          isApproved={isApproved}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

type ArchivePurchaseRequestFormProps = {
  purchaseRequest: PurchaseRequestRef;
  isApproved: boolean;
  onClose: () => void;
};

function ArchivePurchaseRequestForm({
  purchaseRequest,
  isApproved,
  onClose,
}: ArchivePurchaseRequestFormProps) {
  const queryClient = useQueryClient();
  const archivePurchaseRequestFn = useServerFn(archivePurchaseRequest);

  const mutation = useMutation({
    mutationFn: (reason: string) =>
      archivePurchaseRequestFn({
        data: { purchaseRequestId: purchaseRequest.id, reason },
      }),
    onSuccess: async () => {
      onClose();
      // Archiving marks lines "Không mua", so the ledger, red counters and traces change too.
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['purchase-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-ledger'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
        queryClient.invalidateQueries({ queryKey: ['traces'] }),
      ]);
    },
  });

  const form = useAppForm({
    defaultValues: { reason: '' },
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: archivePurchaseRequestSchema.pick({ reason: true }),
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
          <Archive className="size-4 text-muted-foreground" />
          Lưu trữ đề xuất {purchaseRequest.code}
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          {isApproved
            ? 'Đề xuất sẽ ẩn khỏi danh sách đang dùng, sổ mua hàng và truy vết. Các dòng chưa mua đủ hoặc chưa nhận đủ được đánh "Không mua" với lý do bên dưới; dòng đã nhận đủ giữ nguyên.'
            : 'Đề xuất sẽ ẩn khỏi danh sách đang dùng và không sửa hay gửi duyệt được cho tới khi bỏ lưu trữ.'}
        </DialogDescription>
      </DialogHeader>

      <form.AppField name="reason">
        {(field) => (
          <field.TextareaField
            label="Lý do lưu trữ"
            required
            placeholder="Nhập lý do lưu trữ đề xuất"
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
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Đang xử lý...' : 'Lưu trữ'}
        </Button>
      </DialogFooter>
    </form>
  );
}
