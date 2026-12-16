import { Currency } from '@/lib/types/order.type';

// Shared vi-VN number formatters: every screen formats numbers with these instead of declaring
// its own `Intl.NumberFormat`. Both drop trailing zeros.

// Quantities, weights, percentages and stored money (already rounded by the backend to its
// currency's decimals): up to 4 decimals.
export const decimalFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 4,
});

// BOM norms, unit conversion factors and exchange rates are stored with 6 decimals.
export const factorFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 6,
});

// Decimals the backend keeps for money in the currency of a sales or purchase order. Money with no
// order behind it is VND.
export function moneyDecimals(currency: Currency): number {
  return currency === Currency.VND ? 2 : 4;
}

// A signed VND amount such as an order's extra cost: "+ 1.000" for a surcharge, "− 3.000 (Giảm trừ)"
// for a deduction. The caller appends the unit.
export function formatSignedAmount(amount: number): string {
  return amount < 0
    ? `− ${decimalFormatter.format(-amount)} (Giảm trừ)`
    : `+ ${decimalFormatter.format(amount)}`;
}

// The symbol follows an amount; the label sits inside money inputs and next to totals.
export const currencySymbols: Record<Currency, string> = {
  [Currency.VND]: '₫',
  [Currency.USD]: 'USD',
};

export const currencyUnitLabels: Record<Currency, string> = {
  [Currency.VND]: 'VNĐ',
  [Currency.USD]: 'USD',
};
