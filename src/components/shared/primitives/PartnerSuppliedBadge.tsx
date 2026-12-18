import { Badge } from '@/components/ui/badge';
import { suppliedByPartyLabels } from '@/lib/types/bom-line.type';
import { cn } from '@/lib/utils';

type PartnerSuppliedBadgeProps = {
  className?: string;
};

// Marks goods the customer supplies (`suppliedBy === 'PARTNER'`) on BOM lines, job nodes and
// inventory receipts. The caller decides when to render it.
export function PartnerSuppliedBadge({ className }: PartnerSuppliedBadgeProps) {
  return (
    <Badge variant="warning" className={cn('shrink-0', className)}>
      {suppliedByPartyLabels.PARTNER}
    </Badge>
  );
}
