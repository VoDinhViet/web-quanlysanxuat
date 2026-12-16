import { CloseCircle } from '@solar-icons/react';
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
import { cancelOutboundOrder } from '@/features/outbound-orders/api/server-functions/cancel-outbound-order.api';
import type { OutboundOrderDetail } from '@/lib/types/outbound-order.type';

type OutboundOrderCancelDialogProps = {
  order: OutboundOrderDetail;
  trigger: ReactElement;
};

// DRAFT/PENDING_APPROVAL/PENDING_DELIVERY → CANCELLED (BUG-090) — cùng khuôn
// OutboundOrderApproveDialog.tsx. Không đụng tồn kho thật (cả ba trạng thái cho phép huỷ đều chưa
// xuất kho) — giữ chỗ FG tự hết vì HOLDING_STATUSES không còn khớp CANCELLED; phiếu xuất kho nháp
// BE sinh lúc duyệt huỷ theo.
export function OutboundOrderCancelDialog({
  order,
  trigger,
}: OutboundOrderCancelDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const cancelOutboundOrderFn = useServerFn(cancelOutboundOrder);

  const mutation = useMutation({
    mutationFn: () =>
      cancelOutboundOrderFn({ data: { outboundOrderId: order.id } }),
    onSuccess: async () => {
      setOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['outbound-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-issues'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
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
            <CloseCircle />
          </AlertDialogMedia>
          <AlertDialogTitle>Hủy phiếu giao hàng này?</AlertDialogTitle>
          <AlertDialogDescription>
            {`Phiếu ${order.code} sẽ chuyển sang trạng thái "Đã hủy" — thành phẩm đang giữ chỗ cho phiếu này sẽ được giải phóng ngay. Thao tác này không thể hoàn tác.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {mutation.error ? (
          <p className="text-sm text-destructive">{mutation.error.message}</p>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Đóng
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? 'Đang xử lý...' : 'Hủy đơn DO'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
