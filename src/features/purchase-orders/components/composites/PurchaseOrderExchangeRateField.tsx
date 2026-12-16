import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { toast } from 'sonner';

import { Input } from '@/components/ui/input';
import { updatePurchaseOrder } from '@/features/purchase-orders/api/server-functions/update-purchase-order.api';
import {
  CostRow,
  SuffixedInput,
} from '@/features/purchase-orders/components/primitives/PurchaseOrderCostRow';
import { factorFormatter } from '@/lib/currency';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';

type PurchaseOrderExchangeRateFieldProps = {
  purchaseOrder: PurchaseOrderDetail;
  editable: boolean;
};

// The rate converts a USD order to VND in reports. When the order currency differs from the quoted
// one, a new rate also recomputes the unit prices.
export function PurchaseOrderExchangeRateField({
  purchaseOrder,
  editable,
}: PurchaseOrderExchangeRateFieldProps) {
  const queryClient = useQueryClient();
  const updatePurchaseOrderFn = useServerFn(updatePurchaseOrder);
  const [exchangeRate, setExchangeRate] = useState<number | undefined>(
    purchaseOrder.exchangeRate,
  );

  const { mutate: save } = useMutation({
    mutationFn: (nextExchangeRate: number) =>
      updatePurchaseOrderFn({
        data: {
          purchaseOrderId: purchaseOrder.id,
          exchangeRate: nextExchangeRate,
        },
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
    onError: (error) => {
      toast.error(error.message);
      setExchangeRate(purchaseOrder.exchangeRate);
    },
  });

  return (
    <dl>
      <CostRow label={`Tỷ giá quy đổi (1 ${purchaseOrder.currency})`}>
        {editable ? (
          <SuffixedInput suffix="VNĐ">
            <NumericFormat
              customInput={Input}
              className="pr-12 text-right tabular-nums"
              aria-label="Tỷ giá quy đổi"
              value={exchangeRate ?? ''}
              decimalSeparator=","
              thousandSeparator="."
              decimalScale={6}
              allowNegative={false}
              onValueChange={(values) => setExchangeRate(values.floatValue)}
              onBlur={() => {
                if (!exchangeRate) {
                  setExchangeRate(purchaseOrder.exchangeRate);
                  return;
                }
                if (exchangeRate !== purchaseOrder.exchangeRate) {
                  save(exchangeRate);
                }
              }}
            />
          </SuffixedInput>
        ) : (
          `${factorFormatter.format(purchaseOrder.exchangeRate)} VNĐ`
        )}
      </CostRow>
    </dl>
  );
}
