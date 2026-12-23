import { Badge } from '@/components/ui/badge';
import { suppliedByPartyLabels } from '@/lib/types/bom-line.type';
import { cn } from '@/lib/utils';

type PartnerSuppliedBadgeProps = {
  className?: string;
};

export function PartnerSuppliedBadge({ className }: PartnerSuppliedBadgeProps) {
  return (
    <Badge variant="warning" className={cn('shrink-0', className)}>
      {suppliedByPartyLabels.PARTNER}
    </Badge>
  );
}
