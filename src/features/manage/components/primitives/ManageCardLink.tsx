import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { LinkButton } from '@/components/ui/button';
import type { ManageRoutePath } from '@/lib/route-permissions';
import { cn } from '@/lib/utils';

type ManageCardLinkProps = {
  label?: string;
  to: ManageRoutePath;
  className?: string;
};

export function ManageCardLink({
  label = 'Xem chi tiết →',
  to,
  className,
}: ManageCardLinkProps) {
  return (
    <RoutePermissionGate route={to}>
      <div className={cn('flex justify-end', className)}>
        <LinkButton
          to={to}
          variant="link"
          className="h-auto p-0 text-xs font-medium"
        >
          {label}
        </LinkButton>
      </div>
    </RoutePermissionGate>
  );
}
