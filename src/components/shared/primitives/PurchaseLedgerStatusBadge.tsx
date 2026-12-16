import { Badge } from '@/components/ui/badge';
import {
  PurchaseLedgerStatus,
  purchaseLedgerStatusLabels,
} from '@/lib/types/purchase-ledger.type';
import { cn } from '@/lib/utils';

// 5 statuses need more distinct tones than the 3 semantic ones (success/warning/destructive)
// can tell apart, so this mirrors OrderBadges' palette (not InventorySupplyStatusBadge's,
// which only has 3 tones to cover). PurchaseLedgerLegend also reads this map, to render the dot
// on its own without a badge.
export const purchaseLedgerStatusStyles: Record<
  PurchaseLedgerStatus,
  { badge: string; dot: string }
> = {
  [PurchaseLedgerStatus.WAITING_TO_PURCHASE]: {
    badge: 'border-dashed bg-transparent text-muted-foreground',
    dot: 'bg-muted-foreground/60',
  },
  [PurchaseLedgerStatus.QUOTING]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  [PurchaseLedgerStatus.ORDERED]: {
    badge: 'bg-info-soft text-info-ink',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  [PurchaseLedgerStatus.RECEIVING]: {
    badge: 'bg-violet-soft text-violet-ink',
    dot: 'bg-violet-500 dark:bg-violet-400',
  },
  [PurchaseLedgerStatus.COMPLETED]: {
    badge: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
};

type PurchaseLedgerStatusBadgeProps = {
  status: PurchaseLedgerStatus;
  className?: string;
};

export function PurchaseLedgerStatusBadge({
  status,
  className,
}: PurchaseLedgerStatusBadgeProps) {
  const { badge, dot } = purchaseLedgerStatusStyles[status];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {purchaseLedgerStatusLabels[status]}
    </Badge>
  );
}
