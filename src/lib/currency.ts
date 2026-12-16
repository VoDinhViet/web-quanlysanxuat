// Shared vi-VN money formatters — every place that displays an amount in an order's own
// currency, or a VND amount/conversion, reuses these shared instances instead of each
// redeclaring its own `new Intl.NumberFormat(...)` (previously duplicated across
// Create/UpdateOrderTotalsSummary.tsx, Create/UpdateOrderQuantitiesStep.tsx,
// logic/order-stat-tiles.ts).

// An amount in whatever currency the order itself uses (VND, USD, ...) — up to 2 decimals,
// matching the backend's own `round(..., 2)` at every order-level money step (subtotal, discount,
// VAT, total; see OrdersService.recalculateTotals).
export const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 2,
});

// An order line's unit price and line total — up to 4 decimals (the backend stores both with 4),
// no trailing zeros, so 1025.1234 stays whole and 2500 stays "2.500".
export const lineAmountFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 4,
});

// A VND amount specifically — an order's total converted via exchangeRate, or a dashboard
// stat already computed in VND server-side. VND has no sub-unit, so 0 decimals.
export const vndFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 0,
});

// A signed VND amount such as an order's extra cost: "+ 1.000" for a surcharge, "− 3.000 (Giảm trừ)"
// for a deduction. The caller appends the unit.
export function formatSignedAmount(amount: number): string {
  return amount < 0
    ? `− ${vndFormatter.format(-amount)} (Giảm trừ)`
    : `+ ${vndFormatter.format(amount)}`;
}
