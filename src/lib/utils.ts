import type { ClassValue } from 'clsx';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

import type { ProductionJobOperation } from '@/lib/types/production-job.type';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getErrorMessage(
  error: unknown,
  fallback = 'Đã có lỗi xảy ra. Vui lòng thử lại.',
): string {
  return error instanceof Error ? error.message : fallback;
}

export function roundDecimal(value: number, decimals = 4): number {
  const factor = 10 ** decimals;
  const scaled = Number((Math.abs(value) * factor).toPrecision(15));
  return (Math.sign(value) * Math.round(scaled)) / factor;
}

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

export function buildSelectOption(
  item: SelectOptionItem | null | undefined,
): SelectOption | undefined {
  return item ? { value: item.id, label: item.name } : undefined;
}

export function buildOptionsFromLabels<T extends string>(
  labels: Record<T, string>,
): { value: T; label: string }[] {
  return (Object.keys(labels) as T[]).map((value) => ({
    value,
    label: labels[value],
  }));
}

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
