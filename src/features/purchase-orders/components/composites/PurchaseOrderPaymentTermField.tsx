import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { updatePurchaseOrder } from '@/features/purchase-orders/api/server-functions/update-purchase-order.api';
import type { PaymentTerm as PaymentTermType } from '@/lib/types/payment-term.type';
import { PaymentTerm, paymentTermLabels } from '@/lib/types/payment-term.type';

type PurchaseOrderPaymentTermFieldProps = {
  purchaseOrderId: string;
  paymentTerm: PaymentTermType | null;
  editable: boolean;
};

export function PurchaseOrderPaymentTermField({
  purchaseOrderId,
  paymentTerm,
  editable,
}: PurchaseOrderPaymentTermFieldProps) {
  const queryClient = useQueryClient();
  const updatePurchaseOrderFn = useServerFn(updatePurchaseOrder);
  const [value, setValue] = useState(paymentTerm ?? PaymentTerm.IMMEDIATE);

  const { mutate: save } = useMutation({
    mutationFn: (nextPaymentTerm: PaymentTermType) =>
      updatePurchaseOrderFn({
        data: { purchaseOrderId, paymentTerm: nextPaymentTerm },
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
    onError: (error) => {
      toast.error(error.message);
      setValue(paymentTerm ?? PaymentTerm.IMMEDIATE);
    },
  });

  useEffect(() => {
    if (editable && paymentTerm === null) {
      save(PaymentTerm.IMMEDIATE);
    }
  }, [editable, paymentTerm, save]);

  if (!editable) {
    return (
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Điều khoản TT
        </p>
        <p className="truncate text-sm font-medium text-foreground">
          {paymentTermLabels[paymentTerm ?? PaymentTerm.IMMEDIATE]}
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-1">
      <label
        htmlFor="purchase-order-payment-term"
        className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
      >
        Điều khoản TT <span className="text-destructive">*</span>
      </label>
      <Select
        items={paymentTermLabels}
        value={value}
        onValueChange={(nextValue) => {
          if (nextValue === null) return;
          setValue(nextValue);
          save(nextValue);
        }}
      >
        <SelectTrigger
          id="purchase-order-payment-term"
          className="h-9 w-full bg-card text-xs"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.values(PaymentTerm).map((term) => (
            <SelectItem key={term} value={term}>
              {paymentTermLabels[term]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
