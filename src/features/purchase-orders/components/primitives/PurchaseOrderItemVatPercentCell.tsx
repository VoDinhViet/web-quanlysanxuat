import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { toast } from 'sonner';

import { Input } from '@/components/ui/input';
import { updatePurchaseOrderItem } from '@/features/purchase-orders/api/server-functions/update-purchase-order-item.api';
import { decimalFormatter } from '@/lib/currency';

type PurchaseOrderItemVatPercentCellProps = {
  purchaseOrderItemId: string;
  itemName: string;
  vatPercent: number;
  editable: boolean;
};

// Saves on blur; a cleared input means 0%.
export function PurchaseOrderItemVatPercentCell({
  purchaseOrderItemId,
  itemName,
  vatPercent,
  editable,
}: PurchaseOrderItemVatPercentCellProps) {
  const { purchaseOrderId } = useParams({
    from: '/(authed)/manage_/purchase-orders_/$purchaseOrderId',
  });
  const queryClient = useQueryClient();
  const updateItemFn = useServerFn(updatePurchaseOrderItem);
  const [value, setValue] = useState<number | undefined>(vatPercent);

  const { mutate: save, isPending } = useMutation({
    mutationFn: (nextVatPercent: number) =>
      updateItemFn({
        data: {
          purchaseOrderId,
          purchaseOrderItemId,
          vatPercent: nextVatPercent,
        },
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
    onError: (error) => {
      toast.error(error.message);
      setValue(vatPercent);
    },
  });

  if (!editable) {
    return (
      <span className="text-xs font-semibold tabular-nums">
        {decimalFormatter.format(vatPercent)}%
      </span>
    );
  }

  return (
    <div className="relative">
      <NumericFormat
        customInput={Input}
        className="h-8 w-20 pr-6 text-right text-xs tabular-nums"
        value={value ?? ''}
        thousandSeparator="."
        decimalSeparator=","
        decimalScale={4}
        allowNegative={false}
        isAllowed={({ floatValue }) =>
          floatValue === undefined || floatValue <= 100
        }
        disabled={isPending}
        onValueChange={(values) => setValue(values.floatValue)}
        onBlur={() => {
          const nextVatPercent = value ?? 0;
          setValue(nextVatPercent);
          if (nextVatPercent !== vatPercent) save(nextVatPercent);
        }}
        aria-label={`Thuế VAT (%) cho ${itemName}`}
      />
      <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs text-muted-foreground">
        %
      </span>
    </div>
  );
}
