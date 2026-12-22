import { format, parseISO } from 'date-fns';
import type { PaymentRequestDueDateTone } from '@/features/payment-requests/constants/payment-request-due-date';
import {
  formatPaymentRequestDueDateNote,
  resolvePaymentRequestDueDateTone,
} from '@/features/payment-requests/constants/payment-request-due-date';
import {
  currencySymbols,
  decimalFormatter,
  formatSignedAmount,
} from '@/lib/currency';
import { vnZone } from '@/lib/time';
import type { PaymentRequestDetail } from '@/lib/types/payment-request.type';
import { cn } from '@/lib/utils';

type PaymentRequestAmountStripProps = {
  paymentRequest: PaymentRequestDetail;
};

const dueDateToneClassName: Record<PaymentRequestDueDateTone, string> = {
  overdue: 'text-destructive',
  'near-due': 'text-amber-600 dark:text-amber-400',
  normal: 'text-muted-foreground',
};

function formatAmountStripSubtitle(
  paymentRequest: PaymentRequestDetail,
): string | null {
  const hasAdvance = paymentRequest.advancePaymentAmount > 0;
  const hasExtra = paymentRequest.extraCost !== 0;

  if (!hasAdvance && !hasExtra) {
    return null;
  }

  const symbol = currencySymbols[paymentRequest.currency];
  const parts: string[] = [
    `Tổng giá trị ${decimalFormatter.format(paymentRequest.purchaseOrderTotalAmount)} ${symbol}`,
  ];

  if (hasAdvance) {
    parts.push(
      `đã tạm ứng ${decimalFormatter.format(paymentRequest.advancePaymentAmount)} ${symbol}`,
    );
  }

  if (hasExtra) {
    parts.push(
      `phát sinh ${formatSignedAmount(paymentRequest.extraCost)} ${symbol}`,
    );
  }

  return parts.join(' · ');
}

// The one place on the page allowed to be loud — the amount this document exists to get
// approved, at a size that appears nowhere else on the page, next to a due-date countdown coded
// with the same status palette the rest of the page already uses. See "Chỗ duy nhất được phép
// 'to tiếng'" in the design plan this mirrors.
export function PaymentRequestAmountStrip({
  paymentRequest,
}: PaymentRequestAmountStripProps) {
  const today = new Date();
  const tone = resolvePaymentRequestDueDateTone(
    paymentRequest.dueDate,
    paymentRequest.status,
    today,
  );
  const dueDateNote = formatPaymentRequestDueDateNote(
    paymentRequest.dueDate,
    paymentRequest.status,
    today,
  );

  const subtitle = formatAmountStripSubtitle(paymentRequest);

  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-4">
      <div className="space-y-1">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Số tiền đề nghị chi
        </p>
        <p className="font-heading text-3xl font-medium tracking-tight text-foreground tabular-nums">
          {decimalFormatter.format(paymentRequest.requestedAmount)}{' '}
          {currencySymbols[paymentRequest.currency]}
        </p>
        {subtitle && (
          <p className="text-xs text-muted-foreground tabular-nums">
            {subtitle}
          </p>
        )}
      </div>

      <div className="space-y-1 text-right">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Hạn thanh toán
        </p>
        <p className="text-sm font-medium text-foreground">
          {format(
            parseISO(paymentRequest.dueDate, { in: vnZone }),
            'dd/MM/yyyy',
          )}
        </p>
        {dueDateNote && tone ? (
          <p className={cn('text-xs font-medium', dueDateToneClassName[tone])}>
            {dueDateNote}
          </p>
        ) : null}
      </div>
    </div>
  );
}
