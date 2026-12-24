import type { ClassValue } from 'clsx';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { OperationType } from '@/lib/types/operation.type';
import type { ProductionJobOperation } from '@/lib/types/production-job.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';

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

  return roundDecimal(
    operation.plannedQuantity - (operation.allowedRejectedQuantity ?? 0),
  );
}

export function canCloseWithoutReason(
  operation: ProductionJobOperation,
): boolean {
  const requiredQuantity = getRequiredQuantity(operation);
  if (requiredQuantity === null || operation.inputQuantity === null) {
    return false;
  }

  return (
    operation.completedQuantity > 0 &&
    operation.completedQuantity >=
      Math.min(requiredQuantity, operation.inputQuantity)
  );
}

export function canStopWaitingForGoods(
  operation: ProductionJobOperation,
): boolean {
  return (
    operation.type === OperationType.OUTSOURCE &&
    operation.inputQuantity !== null &&
    operation.completedDate !== null &&
    operation.manualClosedAt === null &&
    operation.completedQuantity < operation.plannedQuantity
  );
}

export function resolveOutsourcingDisabledReason(
  jobStatus: ProductionJobStatus,
  operation: ProductionJobOperation,
  isFullySent: boolean,
  isCheckingSentQuantity: boolean,
): string | null {
  if (jobStatus === ProductionJobStatus.PENDING) {
    return 'Job chưa bắt đầu sản xuất';
  }
  if (jobStatus === ProductionJobStatus.SUSPENDED) {
    return 'Job đang treo vì NCR công đoạn';
  }
  if (jobStatus === ProductionJobStatus.WAITING_QC) {
    if (operation.inputQuantity === null) return 'Job đang chờ QC';
    if (operation.manualClosedAt !== null) return 'công đoạn đã đóng tay';
  } else if (jobStatus !== ProductionJobStatus.IN_PROGRESS) {
    return 'Job đã hoàn thành mọi công đoạn';
  }
  if (isCheckingSentQuantity) return 'đang kiểm tra số lượng đã gửi';
  if (isFullySent) return 'đã gửi đủ định mức';
  return null;
}

const percentFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatPercent(count: number, total: number): string {
  if (total === 0) return '0%';

  return percentFormatter.format(count / total);
}
