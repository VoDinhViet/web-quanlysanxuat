import { Currency } from '@/lib/types/order.type';

export const decimalFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 4,
});

export const factorFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 6,
});

export function moneyDecimals(currency: Currency): number {
  return currency === Currency.VND ? 2 : 4;
}

export function formatSignedAmount(amount: number): string {
  return amount < 0
    ? `− ${decimalFormatter.format(-amount)} (Giảm trừ)`
    : `+ ${decimalFormatter.format(amount)}`;
}

export const currencySymbols: Record<Currency, string> = {
  [Currency.VND]: '₫',
  [Currency.USD]: 'USD',
};

export const currencyUnitLabels: Record<Currency, string> = {
  [Currency.VND]: 'VNĐ',
  [Currency.USD]: 'USD',
};
