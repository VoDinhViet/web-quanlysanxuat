import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArchiveRestore } from 'lucide-react';
import type { ReactElement } from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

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
import { unarchivePurchaseRequest } from '@/features/purchase-requests/api/server-functions/unarchive-purchase-request.api';
import type { PurchaseRequestRef } from '@/lib/types/purchase-request.type';

type UnarchivePurchaseRequestDialogProps = {
  purchaseRequest: PurchaseRequestRef;
  trigger: ReactElement;
};

// Needs purchase-requests:approve. Lines already marked "Không mua" stay that way: buying them
// again means switching each line back, as before archiving existed.
export function UnarchivePurchaseRequestDialog({
  purchaseRequest,
  trigger,
}: UnarchivePurchaseRequestDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const unarchivePurchaseRequestFn = useServerFn(unarchivePurchaseRequest);

  const mutation = useMutation({
    mutationFn: () =>
      unarchivePurchaseRequestFn({
        data: { purchaseRequestId: purchaseRequest.id },
      }),
    onSuccess: async () => {
      setOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['purchase-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
        queryClient.invalidateQueries({ queryKey: ['traces'] }),
      ]);
    },
    onError: (error) => {
      setOpen(false);
      toast.error(error.message);
    },
  });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <ArchiveRestore />
          </AlertDialogMedia>
          <AlertDialogTitle>Bỏ lưu trữ đề xuất này?</AlertDialogTitle>
          <AlertDialogDescription>
            {`Đề xuất ${purchaseRequest.code} quay lại danh sách đang dùng. Các dòng đã đánh "Không mua" khi lưu trữ vẫn giữ nguyên, muốn mua lại thì bỏ "Không mua" từng dòng.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Hủy
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? 'Đang xử lý...' : 'Bỏ lưu trữ'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
