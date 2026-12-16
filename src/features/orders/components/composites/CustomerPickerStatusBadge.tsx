import { Badge } from '@/components/ui/badge';
import {
  CustomerStatus,
  customerStatusLabels,
} from '@/lib/types/customer.type';
import { cn } from '@/lib/utils';

type CustomerPickerStatusStyle = {
  badge: string;
  dot: string;
};

const customerPickerStatusStyles: Record<
  CustomerStatus,
  CustomerPickerStatusStyle
> = {
  [CustomerStatus.ACTIVE]: {
    badge: 'bg-success/15 text-success',
    dot: 'bg-success',
  },
  [CustomerStatus.PAUSED]: {
    badge: 'bg-warning/15 text-warning',
    dot: 'bg-warning',
  },
};

type CustomerPickerStatusBadgeProps = {
  status: CustomerStatus;
};

export function CustomerPickerStatusBadge({
  status,
}: CustomerPickerStatusBadgeProps) {
  const { badge, dot } = customerPickerStatusStyles[status];

  return (
    <Badge variant="outline" className={cn('shrink-0', badge)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {customerStatusLabels[status]}
    </Badge>
  );
}
