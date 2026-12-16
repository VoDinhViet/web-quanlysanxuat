import { Flame } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import type { PaymentRequestStatus } from '@/lib/types/payment-request.type';
import { paymentRequestStatusLabels } from '@/lib/types/payment-request.type';
import { cn } from '@/lib/utils';

type BadgeStyle = {
  badge: string;
  dot: string;
};

// Same palette idiom as PurchaseOrderBadges.tsx.
export const paymentRequestStatusStyles: Record<
  PaymentRequestStatus,
  BadgeStyle
> = {
  DRAFT: {
    badge: 'bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
  PENDING: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  REJECTED: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
  PAID: {
    badge: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
  CANCELLED: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
};

type PaymentRequestStatusBadgeProps = {
  status: PaymentRequestStatus;
  className?: string;
};

export function PaymentRequestStatusBadge({
  status,
  className,
}: PaymentRequestStatusBadgeProps) {
  const { badge, dot } = paymentRequestStatusStyles[status];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {paymentRequestStatusLabels[status]}
    </Badge>
  );
}

type PaymentRequestUrgentBadgeProps = {
  className?: string;
};

export function PaymentRequestUrgentBadge({
  className,
}: PaymentRequestUrgentBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn('bg-destructive/10 text-destructive', className)}
    >
      <Flame className="size-3 fill-current" />
      Gấp
    </Badge>
  );
}
