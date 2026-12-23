import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import { Pencil } from 'lucide-react';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { LinkButton } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { vnZone } from '@/lib/time';
import type { DeliveryTone } from '@/lib/types/order.type';
import type { ProductionOrder } from '@/lib/types/production-order.type';
import { cn } from '@/lib/utils';

const deliveryToneClassName: Record<DeliveryTone, string> = {
  overdue: 'text-destructive',
  'near-due': 'text-warning',
  normal: 'text-foreground',
};

const nearDueDays = 3;

function resolveProductionDueDateTone(dueDate: string | null): DeliveryTone {
  if (dueDate === null) {
    return 'normal';
  }

  const daysLeft = differenceInCalendarDays(
    parseISO(dueDate, { in: vnZone }),
    vnZone(Date.now()),
  );

  if (daysLeft < 0) {
    return 'overdue';
  }

  return daysLeft <= nearDueDays ? 'near-due' : 'normal';
}

export function DueDateCell({
  dueDate,
}: {
  dueDate: ProductionOrder['order']['dueDate'];
}) {
  return (
    <span
      className={cn(
        'font-medium',
        deliveryToneClassName[resolveProductionDueDateTone(dueDate)],
      )}
    >
      {dueDate === null
        ? '—'
        : format(parseISO(dueDate, { in: vnZone }), 'dd/MM/yyyy')}
    </span>
  );
}

export function ProductionOrderActionsCell({ row }: { row: ProductionOrder }) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <RoutePermissionGate route="/manage/production-orders/$productionOrderId">
        <Tooltip>
          <TooltipTrigger
            render={
              <LinkButton
                to="/manage/production-orders/$productionOrderId"
                params={{ productionOrderId: row.id }}
                variant="outline"
                size="icon-sm"
                aria-label="Sửa LSX"
                className="text-muted-foreground hover:border-border hover:text-primary"
              >
                <Pencil className="size-3.5" />
              </LinkButton>
            }
          />
          <TooltipContent>Sửa LSX</TooltipContent>
        </Tooltip>
      </RoutePermissionGate>
    </div>
  );
}
