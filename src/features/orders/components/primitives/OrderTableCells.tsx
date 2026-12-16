import { format, parseISO } from 'date-fns';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { Button, LinkButton } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { DeleteOrderDialog } from '@/features/orders/components/composites/DeleteOrderDialog';
import { vnZone } from '@/lib/time';
import type { DeliveryTone, Order } from '@/lib/types/order.type';
import {
  canUpdateOrder,
  OrderStatus,
  resolveDeliveryTone,
  resolveOrderUpdateDisabledHint,
} from '@/lib/types/order.type';
import { cn } from '@/lib/utils';

// Plain grouping, not style: "currency" — the column header already says (VND),
// so "125.000.000.000 ₫" would repeat it.
const currencyFormatter = new Intl.NumberFormat('vi-VN');

const deliveryToneClassName: Record<DeliveryTone, string> = {
  overdue: 'text-destructive',
  'near-due': 'text-warning',
  normal: 'text-foreground',
};

export function MoneyCell({ value }: { value: number }) {
  return <>{currencyFormatter.format(value)}</>;
}

export function DateCell({ value }: { value: string }) {
  return <>{format(parseISO(value, { in: vnZone }), 'dd/MM/yyyy')}</>;
}

export function DueDateCell({ order }: { order: Order }) {
  return (
    <span
      className={cn(
        'font-medium',
        deliveryToneClassName[resolveDeliveryTone(order)],
      )}
    >
      {order.dueDate === null
        ? '—'
        : format(parseISO(order.dueDate, { in: vnZone }), 'dd/MM/yyyy')}
    </span>
  );
}

// A COMPLETED/CANCELLED order can't be edited (backend rejects the PATCH with
// order.error.not_editable, and the update route's own loader redirects away); PENDING_CONFIRMATION
// and everything from AWAITING_PRODUCTION onward can't either, but those are a front-end-only rule
// (the backend still accepts the PATCH) — see canUpdateOrder. Either way "Chỉnh sửa" stays disabled
// with a status-specific hint. Otherwise it links to the update screen, gated on `orders:update`
// same as the create button on the toolbar. The <span tabIndex={0}> wrapper on the disabled action
// is required — a disabled button swallows pointer events and the tooltip would never fire.
// "Xoá" only works while the order is unapproved — DRAFT or REJECTED (backend gate E264) — every
// other status keeps DisabledAction, same idiom as OutboundOrderActionsCell.
export function OrderActionsCell({ order }: { order: Order }) {
  const isEditable = canUpdateOrder(order.status);
  const canDelete =
    order.status === OrderStatus.DRAFT || order.status === OrderStatus.REJECTED;

  return (
    <div className="flex items-center justify-center gap-1.5">
      <Tooltip>
        <TooltipTrigger
          render={
            <LinkButton
              to="/manage/orders/$orderId"
              params={{ orderId: order.id }}
              variant="outline"
              size="icon-sm"
              aria-label="Xem chi tiết"
            >
              <Eye className="size-3.5" />
            </LinkButton>
          }
        />
        <TooltipContent>Xem chi tiết</TooltipContent>
      </Tooltip>
      {isEditable ? (
        <RoutePermissionGate route="/manage/orders/$orderId/update">
          <Tooltip>
            <TooltipTrigger
              render={
                <LinkButton
                  to="/manage/orders/$orderId/update"
                  params={{ orderId: order.id }}
                  variant="outline"
                  size="icon-sm"
                  aria-label="Chỉnh sửa"
                >
                  <Pencil className="size-3.5" />
                </LinkButton>
              }
            />
            <TooltipContent>Chỉnh sửa</TooltipContent>
          </Tooltip>
        </RoutePermissionGate>
      ) : (
        <DisabledAction
          label="Chỉnh sửa"
          hint={resolveOrderUpdateDisabledHint(order.status)}
        >
          <Pencil className="size-3.5" />
        </DisabledAction>
      )}
      {canDelete ? (
        <PermissionGate permission="orders:delete">
          <Tooltip>
            <DeleteOrderDialog
              order={order}
              trigger={
                <TooltipTrigger
                  render={
                    <Button
                      variant="outline"
                      size="icon-sm"
                      aria-label="Xoá đơn hàng"
                      className="border-destructive/20 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  }
                />
              }
            />
            <TooltipContent>Xoá đơn hàng</TooltipContent>
          </Tooltip>
        </PermissionGate>
      ) : (
        <DisabledAction
          label="Xoá đơn hàng"
          hint="chỉ xoá được đơn chưa được duyệt (Nháp hoặc Từ chối)"
        >
          <Trash2 className="size-3.5" />
        </DisabledAction>
      )}
    </div>
  );
}
