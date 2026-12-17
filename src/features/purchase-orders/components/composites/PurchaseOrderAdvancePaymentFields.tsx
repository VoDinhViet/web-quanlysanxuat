import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { toast } from 'sonner';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { updatePurchaseOrderAdvancePayment } from '@/features/purchase-orders/api/server-functions/update-purchase-order-advance-payment.api';
import {
  CostRow,
  SuffixedInput,
} from '@/features/purchase-orders/components/primitives/PurchaseOrderCostRow';
import {
  currencyUnitLabels,
  decimalFormatter,
  moneyDecimals,
} from '@/lib/currency';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';

type PurchaseOrderAdvancePaymentFieldsProps = {
  purchaseOrder: PurchaseOrderDetail;
  editable: boolean;
};

// Two cells of the parent's two-column grid: the note on the left, the amounts on the right.
export function PurchaseOrderAdvancePaymentFields({
  purchaseOrder,
  editable,
}: PurchaseOrderAdvancePaymentFieldsProps) {
  const queryClient = useQueryClient();
  const updateAdvancePaymentFn = useServerFn(updatePurchaseOrderAdvancePayment);
  const [amount, setAmount] = useState<number | undefined>(
    purchaseOrder.advancePaymentAmount,
  );
  const [note, setNote] = useState(purchaseOrder.advancePaymentNote ?? '');
  const unitLabel = currencyUnitLabels[purchaseOrder.currency];

  const { mutate: save } = useMutation({
    mutationFn: (payload: {
      advancePaymentAmount: number;
      advancePaymentNote: string | null;
    }) =>
      updateAdvancePaymentFn({
        data: { purchaseOrderId: purchaseOrder.id, ...payload },
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
      ]);
    },
    onError: (error) => {
      toast.error(error.message);
      setAmount(purchaseOrder.advancePaymentAmount);
      setNote(purchaseOrder.advancePaymentNote ?? '');
    },
  });

  function submit() {
    const advancePaymentAmount = amount ?? 0;
    const advancePaymentNote = note.trim() || null;
    if (
      advancePaymentAmount === purchaseOrder.advancePaymentAmount &&
      advancePaymentNote === purchaseOrder.advancePaymentNote
    ) {
      return;
    }
    save({ advancePaymentAmount, advancePaymentNote });
  }

  return (
    <>
      <div className="space-y-1.5 border-t border-border/60 pt-4">
        <label
          htmlFor="purchase-order-advance-payment-note"
          className="text-sm font-medium text-foreground"
        >
          Diễn giải tạm ứng
        </label>
        {editable ? (
          <Textarea
            id="purchase-order-advance-payment-note"
            className="min-h-20 resize-y bg-card"
            placeholder="Vd: Chuyển khoản đợt 1 ngày 10/10"
            maxLength={255}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            onBlur={submit}
          />
        ) : (
          <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
            {purchaseOrder.advancePaymentNote ?? 'Không có diễn giải.'}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-border/60 pt-4 lg:border-l lg:pl-10">
        <dl>
          <CostRow label="Tạm ứng NCC">
            {editable ? (
              <SuffixedInput suffix={unitLabel}>
                <NumericFormat
                  customInput={Input}
                  className="pr-12 text-right tabular-nums"
                  placeholder="0"
                  aria-label="Tạm ứng NCC"
                  value={amount ?? ''}
                  decimalSeparator=","
                  thousandSeparator="."
                  decimalScale={moneyDecimals(purchaseOrder.currency)}
                  allowNegative={false}
                  onValueChange={(values) => setAmount(values.floatValue)}
                  onBlur={submit}
                />
              </SuffixedInput>
            ) : (
              `− ${decimalFormatter.format(purchaseOrder.advancePaymentAmount)} ${unitLabel}`
            )}
          </CostRow>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-md bg-primary/5 px-3 py-2.5">
          <span className="font-heading text-sm font-medium text-foreground">
            Còn lại phải thanh toán
          </span>
          <div className="ml-auto text-right">
            <span className="font-mono text-2xl font-semibold tracking-tight text-primary tabular-nums">
              {decimalFormatter.format(purchaseOrder.balanceDue)}
            </span>
            <span className="ml-1 text-xs font-medium text-primary">
              {unitLabel}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
