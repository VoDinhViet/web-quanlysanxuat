import { differenceInCalendarDays, parseISO } from 'date-fns';

import { vnZone } from '@/lib/time';
import type { PaymentRequestStatus as PaymentRequestStatusType } from '@/lib/types/payment-request.type';
import { PaymentRequestStatus } from '@/lib/types/payment-request.type';

export type PaymentRequestDueDateTone = 'overdue' | 'near-due' | 'normal';

const nearDueDays = 3;

export function resolvePaymentRequestDueDateTone(
  dueDate: string,
  status: PaymentRequestStatusType,
  today: Date,
): PaymentRequestDueDateTone | null {
  if (
    status === PaymentRequestStatus.PAID ||
    status === PaymentRequestStatus.CANCELLED
  ) {
    return null;
  }

  const daysLeft = differenceInCalendarDays(
    parseISO(dueDate, { in: vnZone }),
    today,
  );

  if (daysLeft < 0) {
    return 'overdue';
  }

  return daysLeft <= nearDueDays ? 'near-due' : 'normal';
}

export function formatPaymentRequestDueDateNote(
  dueDate: string,
  status: PaymentRequestStatusType,
  today: Date,
): string | null {
  if (resolvePaymentRequestDueDateTone(dueDate, status, today) === null) {
    return null;
  }

  const daysLeft = differenceInCalendarDays(
    parseISO(dueDate, { in: vnZone }),
    today,
  );

  if (daysLeft < 0) {
    return `Quá hạn ${Math.abs(daysLeft)} ngày`;
  }

  return daysLeft === 0 ? 'Đến hạn hôm nay' : `Còn ${daysLeft} ngày`;
}
