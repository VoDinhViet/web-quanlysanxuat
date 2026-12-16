import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { toast } from 'sonner';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { updatePurchaseOrder } from '@/features/purchase-orders/api/server-functions/update-purchase-order.api';
import { PurchaseOrderAdvancePaymentFields } from '@/features/purchase-orders/components/composites/PurchaseOrderAdvancePaymentFields';
import { PurchaseOrderExchangeRateField } from '@/features/purchase-orders/components/composites/PurchaseOrderExchangeRateField';
import {
  CostRow,
  SuffixedInput,
} from '@/features/purchase-orders/components/primitives/PurchaseOrderCostRow';
import {
  currencyUnitLabels,
  decimalFormatter,
  moneyDecimals,
} from '@/lib/currency';
import { Currency } from '@/lib/types/order.type';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';
import { roundDecimal } from '@/lib/utils';
import { toVietnameseCurrencyWords } from '@/lib/vietnamese-number-words';

type PurchaseOrderCostsSectionProps = {
  purchaseOrder: PurchaseOrderDetail;
  editable: boolean;
  // Tạm ứng NCC sửa được rộng hơn chi phí khác: cả khi PO đã đặt, tới khi YCTT đã chi.
  advancePaymentEditable: boolean;
};

type CostFieldsPayload = Partial<
  Pick<PurchaseOrderDetail, 'otherCost' | 'otherCostNote'>
>;

// Payment block: cost note plus the exchange rate (USD) or the amount in words (VND) on the left,
// money lines and the total on the right. Editable only while the order is pending; each input saves
// on blur, and the backend computes VAT and totals, so a refetch shows the new numbers.
export function PurchaseOrderCostsSection({
  purchaseOrder,
  editable,
  advancePaymentEditable,
}: PurchaseOrderCostsSectionProps) {
  const queryClient = useQueryClient();
  const updatePurchaseOrderFn = useServerFn(updatePurchaseOrder);
  const [otherCost, setOtherCost] = useState<number | undefined>(
    purchaseOrder.otherCost,
  );
  const [otherCostNote, setOtherCostNote] = useState(
    purchaseOrder.otherCostNote ?? '',
  );
  // Ẩn hẳn khối tạm ứng khi không sửa được và chưa có tạm ứng — giữ giao diện cũ cho PO không dùng.
  const showAdvancePayment =
    advancePaymentEditable || purchaseOrder.advancePaymentAmount > 0;
  const unitLabel = currencyUnitLabels[purchaseOrder.currency];

  const { mutate: save } = useMutation({
    mutationFn: (payload: CostFieldsPayload) =>
      updatePurchaseOrderFn({
        data: { purchaseOrderId: purchaseOrder.id, ...payload },
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
    onError: (error) => {
      toast.error(error.message);
      setOtherCost(purchaseOrder.otherCost);
      setOtherCostNote(purchaseOrder.otherCostNote ?? '');
    },
  });

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-x-10">
      <div className="flex flex-col gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="purchase-order-other-cost-note"
            className="text-sm font-medium text-foreground"
          >
            Diễn giải chi phí khác
          </label>
          {editable ? (
            <>
              <Textarea
                id="purchase-order-other-cost-note"
                className="min-h-20 resize-y bg-card"
                placeholder="Vd: Phí vận chuyển về kho"
                maxLength={255}
                value={otherCostNote}
                onChange={(event) => setOtherCostNote(event.target.value)}
                onBlur={() => {
                  const nextNote = otherCostNote.trim() || null;
                  if (nextNote === purchaseOrder.otherCostNote) return;
                  save({ otherCostNote: nextNote });
                }}
              />
              <p className="text-xs text-muted-foreground">
                Các ô tự lưu khi bạn rời khỏi ô nhập.
              </p>
            </>
          ) : (
            <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
              {purchaseOrder.otherCostNote ?? 'Không có diễn giải.'}
            </p>
          )}
        </div>

        {/* Amount in words exists for VND only; a USD order shows its exchange rate here. */}
        {purchaseOrder.currency === Currency.VND ? (
          <p className="text-sm">
            <span className="text-muted-foreground">Bằng chữ: </span>
            <span className="font-medium text-foreground italic">
              {toVietnameseCurrencyWords(
                showAdvancePayment
                  ? purchaseOrder.balanceDue
                  : purchaseOrder.totalAmount,
              )}
            </span>
          </p>
        ) : (
          <PurchaseOrderExchangeRateField
            purchaseOrder={purchaseOrder}
            editable={editable}
          />
        )}
      </div>

      <div className="flex flex-col gap-3 lg:border-l lg:border-border/60 lg:pl-10">
        <dl className="flex flex-col gap-1">
          <CostRow label="Thành tiền (chưa thuế)">
            {decimalFormatter.format(purchaseOrder.subtotal)} {unitLabel}
          </CostRow>
          {purchaseOrder.vatByRate.map(({ vatPercent, vatAmount }) => (
            <CostRow
              key={vatPercent}
              label={`Thuế VAT ${decimalFormatter.format(vatPercent)}%`}
            >
              {decimalFormatter.format(vatAmount)} {unitLabel}
            </CostRow>
          ))}
          <CostRow label="Chi phí khác">
            {editable ? (
              <SuffixedInput suffix={unitLabel}>
                <NumericFormat
                  customInput={Input}
                  className="pr-12 text-right tabular-nums"
                  placeholder="0"
                  aria-label="Chi phí khác"
                  value={otherCost ?? ''}
                  decimalSeparator=","
                  thousandSeparator="."
                  decimalScale={moneyDecimals(purchaseOrder.currency)}
                  allowNegative={false}
                  onValueChange={(values) => setOtherCost(values.floatValue)}
                  onBlur={() => {
                    const nextOtherCost = otherCost ?? 0;
                    if (nextOtherCost === purchaseOrder.otherCost) return;
                    save({ otherCost: nextOtherCost });
                  }}
                />
              </SuffixedInput>
            ) : (
              `${decimalFormatter.format(purchaseOrder.otherCost)} ${unitLabel}`
            )}
          </CostRow>
        </dl>

        <div className="flex items-start justify-between gap-3 border-t border-border/60 pt-3">
          <span className="pt-1 font-heading text-sm font-medium text-foreground">
            Tổng thanh toán
          </span>
          <div className="text-right">
            <span className="font-mono text-2xl font-semibold tracking-tight text-primary tabular-nums">
              {decimalFormatter.format(purchaseOrder.totalAmount)}
            </span>
            <span className="ml-1 text-xs font-medium text-primary">
              {unitLabel}
            </span>
            {purchaseOrder.currency !== Currency.VND && (
              <p className="text-xs text-muted-foreground tabular-nums">
                ≈{' '}
                {decimalFormatter.format(
                  roundDecimal(
                    purchaseOrder.totalAmount * purchaseOrder.exchangeRate,
                    moneyDecimals(Currency.VND),
                  ),
                )}{' '}
                {currencyUnitLabels[Currency.VND]}
              </p>
            )}
          </div>
        </div>
      </div>

      {showAdvancePayment && (
        <PurchaseOrderAdvancePaymentFields
          purchaseOrder={purchaseOrder}
          editable={advancePaymentEditable}
        />
      )}
    </div>
  );
}
