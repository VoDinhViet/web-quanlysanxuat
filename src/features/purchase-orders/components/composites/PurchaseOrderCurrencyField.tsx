import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { NumericFormat } from 'react-number-format';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { updatePurchaseOrder } from '@/features/purchase-orders/api/server-functions/update-purchase-order.api';
import { SuffixedInput } from '@/features/purchase-orders/components/primitives/PurchaseOrderCostRow';
import { currencyUnitLabels, factorFormatter } from '@/lib/currency';
import { Currency } from '@/lib/types/order.type';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';

type PurchaseOrderCurrencyFieldProps = {
  purchaseOrder: PurchaseOrderDetail;
  editable: boolean;
};

// The order starts in the quoted currency. Changing it makes the backend recompute every unit
// price and the other cost with the exchange rate, so it is confirmed in a dialog first.
export function PurchaseOrderCurrencyField({
  purchaseOrder,
  editable,
}: PurchaseOrderCurrencyFieldProps) {
  const queryClient = useQueryClient();
  const updatePurchaseOrderFn = useServerFn(updatePurchaseOrder);
  const [nextCurrency, setNextCurrency] = useState<Currency | null>(null);
  const [exchangeRate, setExchangeRate] = useState<number>();
  const needsExchangeRate = nextCurrency === Currency.USD;

  const mutation = useMutation({
    mutationFn: (currency: Currency) =>
      updatePurchaseOrderFn({
        data: {
          purchaseOrderId: purchaseOrder.id,
          currency,
          exchangeRate: currency === Currency.USD ? exchangeRate : undefined,
        },
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      setNextCurrency(null);
    },
  });

  if (!editable) {
    return (
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Tiền tệ
        </p>
        <p className="text-sm font-medium text-foreground">
          {currencyUnitLabels[purchaseOrder.currency]}
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-1">
      <label
        htmlFor="purchase-order-currency"
        className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
      >
        Tiền tệ <span className="text-destructive">*</span>
      </label>
      <Select
        items={currencyUnitLabels}
        value={purchaseOrder.currency}
        onValueChange={(currency) => {
          if (currency === null || currency === purchaseOrder.currency) return;
          mutation.reset();
          setExchangeRate(undefined);
          setNextCurrency(currency);
        }}
      >
        <SelectTrigger
          id="purchase-order-currency"
          className="h-9 w-full bg-card text-xs"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.values(Currency).map((currency) => (
            <SelectItem key={currency} value={currency}>
              {currencyUnitLabels[currency]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <AlertDialog
        open={nextCurrency !== null}
        onOpenChange={(open) => {
          if (!open) setNextCurrency(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Đổi tiền tệ sang{' '}
              {nextCurrency ? currencyUnitLabels[nextCurrency] : ''}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Đơn giá và chi phí khác của đơn được quy đổi theo tỷ giá.
              {!needsExchangeRate &&
                ` Tỷ giá đang dùng: 1 USD = ${factorFormatter.format(purchaseOrder.exchangeRate)} VNĐ.`}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {needsExchangeRate && (
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="purchase-order-new-exchange-rate"
                className="text-sm text-muted-foreground"
              >
                Tỷ giá quy đổi (1 USD)
              </label>
              <SuffixedInput suffix="VNĐ">
                <NumericFormat
                  id="purchase-order-new-exchange-rate"
                  customInput={Input}
                  className="pr-12 text-right tabular-nums"
                  value={exchangeRate ?? ''}
                  decimalSeparator=","
                  thousandSeparator="."
                  decimalScale={6}
                  allowNegative={false}
                  onValueChange={(values) => setExchangeRate(values.floatValue)}
                />
              </SuffixedInput>
            </div>
          )}

          {mutation.error ? (
            <p className="text-sm text-destructive">{mutation.error.message}</p>
          ) : null}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={mutation.isPending}>
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={
                mutation.isPending || (needsExchangeRate && !exchangeRate)
              }
              onClick={() => {
                if (nextCurrency) mutation.mutate(nextCurrency);
              }}
            >
              {mutation.isPending ? 'Đang xử lý...' : 'Đổi tiền tệ'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
