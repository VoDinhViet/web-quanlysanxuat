import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Plus } from 'lucide-react';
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
import { billableItemsQueryOptions } from '@/features/payment-requests/api/options';
import { addPaymentRequestItems } from '@/features/payment-requests/api/server-functions/add-payment-request-items.api';
import { BillableLinesTable } from '@/features/payment-requests/components/composites/BillableLinesTable';
import type { BilledQuantityByReceiptItemId } from '@/features/payment-requests/constants/billable-preview';
import { limitToUnbilled } from '@/features/payment-requests/constants/billable-preview';
import type { PaymentRequestDetail } from '@/lib/types/payment-request.type';

type AddPaymentRequestItemsDialogProps = {
  paymentRequest: PaymentRequestDetail;
};

export function AddPaymentRequestItemsDialog({
  paymentRequest,
}: AddPaymentRequestItemsDialogProps) {
  const [open, setOpen] = useState(false);
  const [chosenQuantities, setChosenQuantities] =
    useState<BilledQuantityByReceiptItemId>({});
  const queryClient = useQueryClient();
  const addPaymentRequestItemsFn = useServerFn(addPaymentRequestItems);

  const billableItems = useQuery({
    ...billableItemsQueryOptions(paymentRequest.supplier.id),
    enabled: open,
  });
  const lines =
    billableItems.data?.lines.filter(
      (line) => line.currency === paymentRequest.currency,
    ) ?? [];
  const quantityByReceiptItemId = limitToUnbilled(lines, chosenQuantities);
  const selectedItems = Object.entries(quantityByReceiptItemId).flatMap(
    ([inventoryReceiptItemId, billedQuantity]) => {
      if (billedQuantity === undefined) return [];
      return [{ inventoryReceiptItemId, billedQuantity }];
    },
  );

  const {
    mutate: addItems,
    reset,
    isPending,
    error,
  } = useMutation({
    mutationFn: () =>
      addPaymentRequestItemsFn({
        data: { paymentRequestId: paymentRequest.id, items: selectedItems },
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
      ]);
      setOpen(false);
    },
    onError: () =>
      queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
  });

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    setChosenQuantities({});
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button type="button" variant="outline" size="sm" className="text-xs">
            <Plus className="size-4" />
            Thêm dòng
          </Button>
        }
      />
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Thêm dòng phiếu nhập</DialogTitle>
          <DialogDescription>
            Dòng chưa đề nghị thanh toán của {paymentRequest.supplier.name},
            cùng loại tiền với yêu cầu này.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-auto">
          {billableItems.isPending && (
            <p className="text-sm text-muted-foreground">Đang tải...</p>
          )}
          {billableItems.error && (
            <p className="text-sm text-destructive">
              {billableItems.error.message}
            </p>
          )}
          {billableItems.data && (
            <BillableLinesTable
              lines={lines}
              quantityByReceiptItemId={quantityByReceiptItemId}
              onQuantitiesChange={setChosenQuantities}
              currency={paymentRequest.currency}
              disabled={isPending}
            />
          )}
        </div>

        {error && <p className="text-sm text-destructive">{error.message}</p>}

        <DialogFooter>
          <Button
            type="button"
            disabled={selectedItems.length === 0 || isPending}
            onClick={() => addItems()}
          >
            {isPending ? 'Đang thêm…' : `Thêm ${selectedItems.length} dòng`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
