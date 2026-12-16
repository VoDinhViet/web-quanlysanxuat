import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Send } from 'lucide-react';
import type { ReactElement } from 'react';
import { useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { sendPurchaseRequest } from '@/features/purchase-requests/api/server-functions/send-purchase-request.api';
import type { PurchaseRequestRef } from '@/lib/types/purchase-request.type';

type SendPurchaseRequestDialogProps = {
  purchaseRequest: PurchaseRequestRef;
  trigger: ReactElement;
};

// DRAFT → PENDING_APPROVAL — needs purchase-requests:update (same permission as any edit; the
// submitter can't also be the approver, see PurchaseRequestApprovalActions.tsx).
export function SendPurchaseRequestDialog({
  purchaseRequest,
  trigger,
}: SendPurchaseRequestDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const sendPurchaseRequestFn = useServerFn(sendPurchaseRequest);

  const mutation = useMutation({
    mutationFn: () =>
      sendPurchaseRequestFn({
        data: { purchaseRequestId: purchaseRequest.id },
      }),
    onSuccess: async () => {
      setOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['purchase-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]);
    },
  });

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // A previous failure shouldn't greet the user on reopen.
        if (next) mutation.reset();
      }}
    >
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Send />
          </AlertDialogMedia>
          <AlertDialogTitle>Gửi duyệt đề xuất mua hàng này?</AlertDialogTitle>
          <AlertDialogDescription>
            {`Đề xuất ${purchaseRequest.code} sẽ chuyển sang trạng thái "Chờ duyệt" và chờ Giám đốc duyệt.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {mutation.error ? (
          <p className="text-sm text-destructive">{mutation.error.message}</p>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Hủy
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? 'Đang xử lý...' : 'Gửi duyệt'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
