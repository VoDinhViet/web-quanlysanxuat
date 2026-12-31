import { Badge } from '@/components/ui/badge';
import type { Order } from '@/lib/types/order.type';
import {
  awaitingDeliveryLabel,
  awaitingDeliveryTone,
  isAwaitingDelivery,
  OrderStatus,
  orderStatusLabels,
  overdueLabel,
  overdueTone,
} from '@/lib/types/order.type';
import { cn } from '@/lib/utils';

export type OrderBadgeTone =
  | OrderStatus
  | typeof awaitingDeliveryTone
  | typeof overdueTone;

type OrderBadgeStyle = {
  badge: string;
  dot: string;
};

export const orderBadgeStyles: Record<OrderBadgeTone, OrderBadgeStyle> = {
  [OrderStatus.DRAFT]: {
    badge: 'border-dashed bg-transparent text-muted-foreground',
    dot: 'bg-muted-foreground/60',
  },
  [OrderStatus.PENDING_CONFIRMATION]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  [OrderStatus.REJECTED]: {
    badge: 'bg-destructive-soft text-destructive-ink',
    dot: 'bg-rose-500 dark:bg-rose-400',
  },
  [OrderStatus.AWAITING_PRODUCTION]: {
    badge: 'bg-violet-soft text-violet-ink',
    dot: 'bg-violet-500',
  },
  [OrderStatus.IN_PROGRESS]: {
    badge: 'bg-info-soft text-info-ink',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  [awaitingDeliveryTone]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-orange-500 dark:bg-orange-400',
  },
  [OrderStatus.COMPLETED]: {
    badge: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
  [OrderStatus.CANCELLED]: {
    badge: 'bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
  [overdueTone]: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
};

export const orderBadgeLabels: Record<OrderBadgeTone, string> = {
  ...orderStatusLabels,
  [awaitingDeliveryTone]: awaitingDeliveryLabel,
  [overdueTone]: overdueLabel,
};

export function resolveOrderTone(
  order: Pick<Order, 'status' | 'isProductionCompleted'>,
): OrderBadgeTone {
  if (isAwaitingDelivery(order)) return awaitingDeliveryTone;
  return order.status;
}

type OrderStatusBadgeProps = {
  tone: OrderBadgeTone;
  className?: string;
};

export function OrderStatusBadge({ tone, className }: OrderStatusBadgeProps) {
  const { badge, dot } = orderBadgeStyles[tone];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {orderBadgeLabels[tone]}
    </Badge>
  );
}
