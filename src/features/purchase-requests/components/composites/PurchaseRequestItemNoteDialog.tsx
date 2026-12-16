import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Loader2, Save } from 'lucide-react';
import type { ReactElement } from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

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
import { updatePurchaseRequestItem } from '@/features/purchase-requests/api/server-functions/update-purchase-request-item.api';
import { updatePurchaseRequestItemNoteSchema } from '@/features/purchase-requests/schemas/update-purchase-request-item-note.schema';
import { useAppForm } from '@/hooks/use-app-form';

type PurchaseRequestItemNoteDialogProps = {
  purchaseRequestItemId: string;
  itemName: string;
  note: string | null;
  trigger: ReactElement;
};

export function PurchaseRequestItemNoteDialog({
  purchaseRequestItemId,
  itemName,
  note,
  trigger,
}: PurchaseRequestItemNoteDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="shadow-lg ring-0 sm:max-w-md">
        {/* The dialog unmounts content while closed, so this form re-mounts on each
            open and its state seeds fresh from `note`. */}
        <PurchaseRequestItemNoteDialogForm
          purchaseRequestItemId={purchaseRequestItemId}
          itemName={itemName}
          note={note}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

type PurchaseRequestItemNoteDialogFormProps = {
  purchaseRequestItemId: string;
  itemName: string;
  note: string | null;
  onClose: () => void;
};

function PurchaseRequestItemNoteDialogForm({
  purchaseRequestItemId,
  itemName,
  note,
  onClose,
}: PurchaseRequestItemNoteDialogFormProps) {
  // `purchaseRequestId` is a route param, not per-row data — read it directly instead of
  // threading it down through Page → Section → columns factory → this cell's whole call chain.
  const { purchaseRequestId } = useParams({
    from: '/(authed)/manage_/purchase-requests_/$purchaseRequestId',
  });
  const queryClient = useQueryClient();
  const updateItemFn = useServerFn(updatePurchaseRequestItem);

  const { mutateAsync: save, isPending } = useMutation({
    mutationFn: (nextNote: string | null) =>
      updateItemFn({
        data: { purchaseRequestId, purchaseRequestItemId, note: nextNote },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['purchase-requests'] });
      onClose();
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: { note: note ?? '' },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: updatePurchaseRequestItemNoteSchema },
    onSubmit: ({ value }) =>
      save(value.note.length > 0 ? value.note : null).catch(() => undefined),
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
          Ghi chú vật tư
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          {itemName}
        </DialogDescription>
      </DialogHeader>

      <form.AppField name="note">
        {(field) => (
          <field.TextareaField
            label="Ghi chú"
            placeholder="Nhập ghi chú (nếu có)"
          />
        )}
      </form.AppField>

      <DialogFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onClose}
        >
          Hủy
        </Button>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
        >
          {([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              disabled={!canSubmit || isSubmitting || isPending}
            >
              {isSubmitting || isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              Lưu
            </Button>
          )}
        </form.Subscribe>
      </DialogFooter>
    </form>
  );
}
