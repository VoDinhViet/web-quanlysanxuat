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

// Duplicated from OrderTableCells.tsx rather than imported — a feature may only
// read another feature's data through its api/index.ts barrel, never its
// components (see .claude/rules/architecture.md "Layer boundaries").
const deliveryToneClassName: Record<DeliveryTone, string> = {
  overdue: 'text-destructive',
  'near-due': 'text-warning',
  normal: 'text-foreground',
};

// Days before dueDate at which the date turns orange — mirrors order.type.ts's own (unexported)
// nearDueDays. Only the date math is reproduced here, not order.type.ts's `expired`/OrderStatus
// branches: GET /production-orders only ever returns rows whose order is
// AWAITING_PRODUCTION/IN_PROGRESS (never COMPLETED), so a plain date compare is equivalent for
// this list — see ProductionOrdersService.ORDERS_IN_SCOPE in the backend.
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

// Nút "Sửa LSX" chuyển đến màn hình chi tiết / chỉnh sửa LSX.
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
