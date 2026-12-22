import { Badge } from '@/components/ui/badge';
import {
  StockQualityStatus,
  stockQualityStatusLabels,
} from '@/lib/types/stock-quality.type';

type StockQualityBadgeProps = {
  status: StockQualityStatus;
  className?: string;
};

const stockQualityBadgeVariants = {
  [StockQualityStatus.OK]: 'success',
  [StockQualityStatus.NG]: 'destructive',
} as const;

// Compartment of a finished-goods line or ledger entry: OK (green) or NG (red).
export function StockQualityBadge({
  status,
  className,
}: StockQualityBadgeProps) {
  return (
    <Badge variant={stockQualityBadgeVariants[status]} className={className}>
      {stockQualityStatusLabels[status]}
    </Badge>
  );
}
