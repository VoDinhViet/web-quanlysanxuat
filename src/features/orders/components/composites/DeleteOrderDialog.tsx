import { TrashBinTrash } from '@solar-icons/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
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
import { deleteOrder } from '@/features/orders/api/server-functions/delete-order.api';
import type { Order } from '@/lib/types/order.type';

type DeleteOrderDialogProps = {
  order: Pick<Order, 'id' | 'code'>;
  trigger: ReactElement;
  onDeleted?: () => void;
};

// Cùng khuôn DeleteOutboundOrderDialog.tsx — chỉ nên render khi đơn còn DRAFT/REJECTED (BE cũng
// chặn lại bằng E264 nếu không, xem OrderTableCells.tsx's caller).
export function DeleteOrderDialog({
  order,
  trigger,
  onDeleted,
}: DeleteOrderDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const deleteOrderFn = useServerFn(deleteOrder);

  const mutation = useMutation({
    mutationFn: () => deleteOrderFn({ data: { orderId: order.id } }),
    onSuccess: async () => {
      setOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['orders'] });
      onDeleted?.();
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
            <TrashBinTrash />
          </AlertDialogMedia>
          <AlertDialogTitle>Xoá đơn hàng</AlertDialogTitle>
          <AlertDialogDescription>
            {`Bạn chắc chắn muốn xoá đơn "${order.code}"? Thao tác này không thể hoàn tác.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Đóng
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? 'Đang xoá…' : 'Xoá đơn'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
