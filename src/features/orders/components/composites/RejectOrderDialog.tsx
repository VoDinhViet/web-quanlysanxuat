import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Loader2 } from 'lucide-react';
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
import { rejectOrder } from '@/features/orders/api/server-functions/reject-order.api';
import { rejectOrderSchema } from '@/features/orders/schemas/reject-order.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { OrderDetail } from '@/lib/types/order.type';

type RejectOrderDialogProps = {
  order: OrderDetail;
  trigger: ReactElement;
};

// PENDING_CONFIRMATION → REJECTED, reason required — director-level (orders:approve).
export function RejectOrderDialog({ order, trigger }: RejectOrderDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        <RejectOrderForm order={order} onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

type RejectOrderFormProps = {
  order: OrderDetail;
  onClose: () => void;
};

function RejectOrderForm({ order, onClose }: RejectOrderFormProps) {
  const queryClient = useQueryClient();
  const rejectOrderFn = useServerFn(rejectOrder);

  const mutation = useMutation({
    mutationFn: (reason: string) =>
      rejectOrderFn({ data: { orderId: order.id, reason } }),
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
      onDynamic: rejectOrderSchema.pick({ reason: true }),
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
          Từ chối đơn hàng {order.code}
        </DialogTitle>
        <DialogDescription className="text-xs text-muted-foreground">
          Đơn hàng sẽ chuyển sang trạng thái "Từ chối". Vui lòng nhập lý do để
          nhân viên kinh doanh nắm thông tin.
        </DialogDescription>
      </DialogHeader>

      <form.AppField name="reason">
        {(field) => (
          <field.TextareaField
            label="Lý do từ chối"
            required
            maxLength={1000}
            placeholder="Nhập lý do từ chối đơn hàng..."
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
        <Button
          type="submit"
          variant="destructive"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="mr-1 size-4 animate-spin" />
              Đang xử lý...
            </>
          ) : (
            'Từ chối'
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}
