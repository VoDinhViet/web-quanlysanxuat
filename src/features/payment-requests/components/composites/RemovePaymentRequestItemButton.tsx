import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { removePaymentRequestItem } from '@/features/payment-requests/api/server-functions/remove-payment-request-item.api';

type RemovePaymentRequestItemButtonProps = {
  paymentRequestId: string;
  itemId: string;
  supplyName: string;
};

export function RemovePaymentRequestItemButton({
  paymentRequestId,
  itemId,
  supplyName,
}: RemovePaymentRequestItemButtonProps) {
  const queryClient = useQueryClient();
  const removePaymentRequestItemFn = useServerFn(removePaymentRequestItem);

  const { mutate: remove, isPending } = useMutation({
    mutationFn: () =>
      removePaymentRequestItemFn({ data: { paymentRequestId, itemId } }),
    onError: (error) => toast.error(error.message),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
      ]),
  });

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Bỏ dòng ${supplyName}`}
      className="text-muted-foreground hover:text-destructive"
      disabled={isPending}
      onClick={() => remove()}
    >
      {isPending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Trash2 className="size-4" />
      )}
    </Button>
  );
}
