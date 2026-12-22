import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { updatePaymentRequestItem } from '@/features/payment-requests/api/server-functions/update-payment-request-item.api';
import { roundDecimal } from '@/lib/utils';

type PaymentRequestItemQuantityCellProps = {
  paymentRequestId: string;
  itemId: string;
  billedQuantity: number;
  unbilledQuantity: number;
  supplyName: string;
};

// Saves as soon as the input loses focus with a different quantity.
export function PaymentRequestItemQuantityCell({
  paymentRequestId,
  itemId,
  billedQuantity,
  unbilledQuantity,
  supplyName,
}: PaymentRequestItemQuantityCellProps) {
  const queryClient = useQueryClient();
  const updatePaymentRequestItemFn = useServerFn(updatePaymentRequestItem);

  const {
    mutate: updateQuantity,
    isPending,
    failureCount,
  } = useMutation({
    mutationFn: (nextQuantity: number) =>
      updatePaymentRequestItemFn({
        data: { paymentRequestId, itemId, billedQuantity: nextQuantity },
      }),
    onError: (error) => toast.error(error.message),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
      ]),
  });

  return (
    <NumericCellInput
      // Remount after a failed save so the input falls back to the stored quantity.
      key={failureCount}
      aria-label={`SL đợt này của ${supplyName}`}
      className="ml-auto w-24 text-right"
      value={billedQuantity}
      min={0.0001}
      max={roundDecimal(billedQuantity + unbilledQuantity)}
      disabled={isPending}
      onValueChange={(next) => {
        if (next === undefined || next === billedQuantity) return;
        updateQuantity(next);
      }}
    />
  );
}
