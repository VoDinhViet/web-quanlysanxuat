import { Archive } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  PurchaseRequestStatus,
  purchaseRequestStatusLabels,
} from '@/lib/types/purchase-request.type';
import { cn } from '@/lib/utils';

type StatusBadgeStyle = {
  badge: string;
  dot: string;
};

const statusStyles: Record<PurchaseRequestStatus, StatusBadgeStyle> = {
  [PurchaseRequestStatus.DRAFT]: {
    badge: 'bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground/50',
  },
  [PurchaseRequestStatus.PENDING_APPROVAL]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  [PurchaseRequestStatus.APPROVED]: {
    badge: 'bg-success-soft text-success-ink',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
  },
  [PurchaseRequestStatus.REJECTED]: {
    badge: 'bg-destructive/10 text-destructive dark:bg-destructive/15',
    dot: 'bg-destructive',
  },
};

type PurchaseRequestStatusBadgeProps = {
  status: PurchaseRequestStatus;
  className?: string;
};

export function PurchaseRequestStatusBadge({
  status,
  className,
}: PurchaseRequestStatusBadgeProps) {
  const { badge, dot } = statusStyles[status];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {purchaseRequestStatusLabels[status]}
    </Badge>
  );
}

// Archiving keeps `status`, so this badge sits next to the status badge instead of replacing it.
export function PurchaseRequestArchivedBadge({
  className,
}: {
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn('bg-muted text-muted-foreground', className)}
    >
      <Archive className="size-3" />
      Đã lưu trữ
    </Badge>
  );
}
