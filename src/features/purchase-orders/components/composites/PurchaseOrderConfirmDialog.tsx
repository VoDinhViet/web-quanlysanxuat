import { CheckCircle } from '@solar-icons/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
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
import { confirmPurchaseOrder } from '@/features/purchase-orders/api/server-functions/confirm-purchase-order.api';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';

type PurchaseOrderConfirmDialogProps = {
  purchaseOrder: PurchaseOrderDetail;
  trigger: ReactElement;
};

// DRAFT → ORDERED (terminal short of a cancel). `trigger`'s own disabled state (set by
// PurchaseOrderDetailActions.tsx from the same 2 conditions the backend enforces — expectedDate
// set, every item priced) is the client-side precheck; the backend still re-validates.
export function PurchaseOrderConfirmDialog({
  purchaseOrder,
  trigger,
}: PurchaseOrderConfirmDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const confirmPurchaseOrderFn = useServerFn(confirmPurchaseOrder);

  const mutation = useMutation({
    mutationFn: () =>
      confirmPurchaseOrderFn({ data: { purchaseOrderId: purchaseOrder.id } }),
    onSuccess: async () => {
      setOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-ledger'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
      ]);
    },
  });

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) mutation.reset();
      }}
    >
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <CheckCircle />
          </AlertDialogMedia>
          <AlertDialogTitle>Xác nhận đặt hàng?</AlertDialogTitle>
          <AlertDialogDescription>
            {`Đơn đặt hàng NCC ${purchaseOrder.code} sẽ chuyển sang trạng thái "Đã đặt hàng" và gửi cho NCC. Không thể sửa SL đặt, đơn giá, VAT, tiền tệ và tỷ giá sau khi xác nhận.`}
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
            {mutation.isPending ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
