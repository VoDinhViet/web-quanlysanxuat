import type { ClassValue } from 'clsx';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

import type { ProductionJobOperation } from '@/lib/types/production-job.type';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Narrows an unknown thrown value (e.g. from a route errorComponent, which can catch
// anything) down to a displayable message — an Error's own message, or a fallback for
// anything else thrown (a string, a plain object, etc).
export function getErrorMessage(
  error: unknown,
  fallback = 'Đã có lỗi xảy ra. Vui lòng thử lại.',
): string {
  return error instanceof Error ? error.message : fallback;
}

// Same rounding as the backend (4 decimals by default, `moneyDecimals` for money), so client-side
// previews and comparisons never drift from what the server stores.
export function roundDecimal(value: number, decimals = 4): number {
  const factor = 10 ** decimals;
  // 15 significant digits drop the float noise first, so 1.005 rounds up like Postgres `numeric`.
  const scaled = Number((Math.abs(value) * factor).toPrecision(15));
  return (Math.sign(value) * Math.round(scaled)) / factor;
}

// "DEMO-BL-500 · R01"; just the code when there is no revision.
export function formatCodeRevision(
  code: string,
  revision?: string | null,
): string {
  return revision ? `${code} · ${revision}` : code;
}

export interface SelectOptionItem {
  id: string;
  name: string;
}

export interface SelectOption {
  label: string;
  value: string;
}

// Maps a single optional `{id, name}` reference to a select/combobox option, or
// `undefined` when absent — for a preselected value handed to `ComboboxField`.
export function buildSelectOption(
  item: SelectOptionItem | null | undefined,
): SelectOption | undefined {
  return item ? { value: item.id, label: item.name } : undefined;
}

// Turns a domain label map ({ WORKING: "Đang làm việc" }) into select/radio
// options. Object.keys returns string[], so the cast restores the key type.
export function buildOptionsFromLabels<T extends string>(
  labels: Record<T, string>,
): { value: T; label: string }[] {
  return (Object.keys(labels) as T[]).map((value) => ({
    value,
    label: labels[value],
  }));
}

// NG-threshold Job: the quantity good pieces must reach before the operation may be closed (the
// plan, capped by the input it received); null on a legacy Job, which closes below plan.
export function getRequiredQuantity(
  operation: ProductionJobOperation,
): number | null {
  if (operation.inputQuantity === null) return null;

  return Math.min(operation.plannedQuantity, operation.inputQuantity);
}

export function hasReachedRequiredQuantity(
  operation: ProductionJobOperation,
): boolean {
  const requiredQuantity = getRequiredQuantity(operation);

  return (
    requiredQuantity === null ||
    (operation.completedQuantity > 0 &&
      operation.completedQuantity >= requiredQuantity)
  );
}
