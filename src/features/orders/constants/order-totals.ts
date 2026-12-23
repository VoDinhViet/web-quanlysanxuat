import type { OrderItemFormValue } from '@/features/orders/schemas/order-item-form.schema';
import { decimalFormatter, moneyDecimals } from '@/lib/currency';
import {
  Currency,
  OrderDiscountType,
  OrderItemStatus,
} from '@/lib/types/order.type';
import { roundDecimal } from '@/lib/utils';

export type OrderTotals = {
  subtotal: number;
  discountAmount: number;
  vatAmount: number;
  shippingFee: number;
  total: number;
  totalVnd: number;
};

export function computeOrderTotals(
  items: OrderItemFormValue[],
  discountType: OrderDiscountType,
  discountValue: number,
  vatPercent: number,
  shippingFee: number,
  exchangeRate: number,
  currency: Currency,
): OrderTotals {
  const decimals = moneyDecimals(currency);
  const round = (value: number) => roundDecimal(value, decimals);

  const subtotal = round(
    items
      .filter((item) => item.status !== OrderItemStatus.CANCELLED)
      .reduce((sum, item) => sum + estimateLineTotal(item, currency), 0),
  );

  const discountAmount = round(
    discountType === OrderDiscountType.PERCENT
      ? (subtotal * discountValue) / 100
      : discountValue,
  );

  const vatAmount = round(((subtotal - discountAmount) * vatPercent) / 100);
  const roundedShippingFee = round(shippingFee);
  const total = round(
    subtotal - discountAmount + vatAmount + roundedShippingFee,
  );
  const totalVnd = roundDecimal(
    total * exchangeRate,
    moneyDecimals(Currency.VND),
  );

  return {
    subtotal,
    discountAmount,
    vatAmount,
    shippingFee: roundedShippingFee,
    total,
    totalVnd,
  };
}

export function formatSignedAmount(amount: number, sign: '+' | '−'): string {
  return amount > 0
    ? `${sign}${decimalFormatter.format(amount)}`
    : decimalFormatter.format(0);
}

export function estimateLineTotal(
  item: Pick<OrderItemFormValue, 'quantity' | 'unitPrice' | 'discountPercent'>,
  currency: Currency,
): number {
  const decimals = moneyDecimals(currency);
  const quantity = item.quantity ?? 0;
  const unitPrice = roundDecimal(item.unitPrice ?? 0, decimals);
  const discountPercent = item.discountPercent ?? 0;

  return roundDecimal(
    quantity * unitPrice * (1 - discountPercent / 100),
    decimals,
  );
}
