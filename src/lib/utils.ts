import { clsx } from "clsx"
import type { ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Narrows an unknown thrown value (e.g. from a route errorComponent, which can catch
// anything) down to a displayable message — an Error's own message, or a fallback for
// anything else thrown (a string, a plain object, etc).
export function getErrorMessage(
  error: unknown,
  fallback = "Đã có lỗi xảy ra. Vui lòng thử lại."
): string {
  return error instanceof Error ? error.message : fallback
}

// Rounds to 2 decimal places — matches the backend's own round(..., 2) for an order's
// subtotal/discount/VAT/total and currency conversion (see OrdersService.recalculateTotals), so
// client-side previews never drift from what the server stores.
export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

// 4-decimal counterpart of `roundMoney` for an order line's total — OrdersService.recalculateTotals
// rounds `line_total` to 4 decimals.
export function roundLineAmount(value: number): number {
  return Math.round(value * 10000) / 10000
}

export interface SelectOptionItem {
  id: string
  name: string
}

export interface SelectOption {
  label: string
  value: string
}

// Turns `{id, name}` reference rows (departments, positions, roles) into
// select options.
export function buildSelectOptions(items: SelectOptionItem[]): SelectOption[] {
  return items.map((item) => ({ value: item.id, label: item.name }))
}

// One-value counterpart of `buildSelectOptions`: maps a single optional
// `{id, name}` reference to a select/combobox option, or `undefined` when
// absent — for a preselected value handed to `ComboboxField`.
export function buildSelectOption(
  item: SelectOptionItem | null | undefined
): SelectOption | undefined {
  return item ? { value: item.id, label: item.name } : undefined
}

// Turns a domain label map ({ WORKING: "Đang làm việc" }) into select/radio
// options. Object.keys returns string[], so the cast restores the key type.
export function buildOptionsFromLabels<T extends string>(
  labels: Record<T, string>
): { value: T; label: string }[] {
  return (Object.keys(labels) as T[]).map((value) => ({
    value,
    label: labels[value],
  }))
}
