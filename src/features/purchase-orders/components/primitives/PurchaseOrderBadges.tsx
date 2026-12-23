import { Badge } from '@/components/ui/badge';
import {
  PurchaseOrderProgress,
  PurchaseOrderStatus,
  purchaseOrderProgressLabels,
  purchaseOrderStatusLabels,
} from '@/lib/types/purchase-order.type';
import { cn } from '@/lib/utils';

type BadgeStyle = {
  badge: string;
  dot: string;
};

export const purchaseOrderStatusStyles: Record<
  PurchaseOrderStatus,
  BadgeStyle
> = {
  [PurchaseOrderStatus.PENDING_CONFIRMATION]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  [PurchaseOrderStatus.ORDERED]: {
    badge: 'bg-info-soft text-info-ink',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  [PurchaseOrderStatus.CANCELLED]: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
};

type PurchaseOrderStatusBadgeProps = {
  status: PurchaseOrderStatus;
  className?: string;
};

export function PurchaseOrderStatusBadge({
  status,
  className,
}: PurchaseOrderStatusBadgeProps) {
  const { badge, dot } = purchaseOrderStatusStyles[status];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {purchaseOrderStatusLabels[status]}
    </Badge>
  );
}

export const purchaseOrderProgressStyles: Record<
  PurchaseOrderProgress,
  BadgeStyle
> = {
  [PurchaseOrderProgress.PENDING_CONFIRMATION]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  [PurchaseOrderProgress.ORDERED]: {
    badge: 'bg-info-soft text-info-ink',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  [PurchaseOrderProgress.RECEIVING]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  [PurchaseOrderProgress.COMPLETED]: {
    badge: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
  [PurchaseOrderProgress.CANCELLED]: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
};

type PurchaseOrderProgressBadgeProps = {
  progress: PurchaseOrderProgress;
  className?: string;
};

export function PurchaseOrderProgressBadge({
  progress,
  className,
}: PurchaseOrderProgressBadgeProps) {
  const { badge, dot } = purchaseOrderProgressStyles[progress];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {purchaseOrderProgressLabels[progress]}
    </Badge>
  );
}
