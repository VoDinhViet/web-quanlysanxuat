import { Badge } from '@/components/ui/badge';
import {
  PartnerStatus,
  partnerStatusLabels,
} from '@/lib/types/business-partner.type';
import { cn } from '@/lib/utils';

type BusinessPartnerPickerStatusStyle = {
  badge: string;
  dot: string;
};

const partnerPickerStatusStyles: Record<
  PartnerStatus,
  BusinessPartnerPickerStatusStyle
> = {
  [PartnerStatus.ACTIVE]: {
    badge: 'bg-success/15 text-success',
    dot: 'bg-success',
  },
  [PartnerStatus.PAUSED]: {
    badge: 'bg-warning/15 text-warning',
    dot: 'bg-warning',
  },
};

type BusinessPartnerPickerStatusBadgeProps = {
  status: PartnerStatus;
};

export function BusinessPartnerPickerStatusBadge({
  status,
}: BusinessPartnerPickerStatusBadgeProps) {
  const { badge, dot } = partnerPickerStatusStyles[status];

  return (
    <Badge variant="outline" className={cn('shrink-0', badge)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {partnerStatusLabels[status]}
    </Badge>
  );
}
