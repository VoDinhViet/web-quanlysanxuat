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
import { completeOrder } from '@/features/orders/api/server-functions/complete-order.api';
import { completeOrderSchema } from '@/features/orders/schemas/complete-order.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { OrderDetail } from '@/lib/types/order.type';

type CompleteOrderDialogProps = {
  order: OrderDetail;
  trigger: ReactElement;
};

// IN_PROGRESS → COMPLETED by hand, reason required (orders:update). A Dialog (not AlertDialog)
// because it needs the reason field, same split as RejectOrderDialog.tsx.
export function CompleteOrderDialog({
  order,
  trigger,
}: CompleteOrderDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        <CompleteOrderForm order={order} onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

type CompleteOrderFormProps = {
  order: OrderDetail;
  onClose: () => void;
};

function CompleteOrderForm({ order, onClose }: CompleteOrderFormProps) {
  const queryClient = useQueryClient();
  const completeOrderFn = useServerFn(completeOrder);

  const mutation = useMutation({
    mutationFn: (reason: string) =>
      completeOrderFn({ data: { orderId: order.id, reason } }),
    onSuccess: async () => {
      onClose();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['orders'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]);
    },
  });

  const form = useAppForm({
    defaultValues: { reason: '' },
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: completeOrderSchema.pick({ reason: true }),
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
      className="flex flex-col gap-4"
    >
      <DialogHeader className="gap-1.5 text-left">
        <DialogTitle className="text-base font-medium text-foreground">
          Hoàn thành đơn hàng {order.code}
        </DialogTitle>
        <DialogDescription className="text-xs text-muted-foreground">
          Đơn chuyển sang "Hoàn thành" dù chưa giao đủ số lượng đặt, không sửa
          hay giao thêm được nữa. Vui lòng nhập lý do.
        </DialogDescription>
      </DialogHeader>

      <form.AppField name="reason">
        {(field) => (
          <field.TextareaField
            label="Lý do hoàn thành"
            required
            maxLength={500}
            placeholder="Ví dụ: khách đồng ý nhận thiếu, phần còn lại huỷ"
          />
        )}
      </form.AppField>

      {mutation.error ? (
        <p className="text-xs text-destructive">{mutation.error.message}</p>
      ) : null}

      <DialogFooter className="gap-2 sm:gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={mutation.isPending}
        >
          Hủy
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Đang xử lý...' : 'Hoàn thành đơn'}
        </Button>
      </DialogFooter>
    </form>
  );
}
