import { AltArrowLeft } from '@solar-icons/react';
import { Link } from '@tanstack/react-router';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import type { ReactNode } from 'react';
import { OrderDetailStatTiles } from '@/features/orders/components/composites/OrderDetailStatTiles';
import { OrderDetailActions } from '@/features/orders/components/layouts/OrderDetailActions';
import { OrderStatusBadge } from '@/features/orders/components/primitives/OrderBadges';
import { vnZone } from '@/lib/time';
import type {
  DeliveryTone,
  OrderDetail,
  OrderItem,
} from '@/lib/types/order.type';
import {
  OrderStatus,
  overdueTone,
  resolveDeliveryTone,
} from '@/lib/types/order.type';
import { paymentTermShortLabels } from '@/lib/types/payment-term.type';

const deliveryToneClassName: Record<DeliveryTone, string> = {
  overdue: 'text-destructive',
  'near-due': 'text-warning',
  normal: 'text-foreground',
};

function formatDueDateNote(order: OrderDetail): string | null {
  if (
    order.dueDate === null ||
    order.status === OrderStatus.COMPLETED ||
    order.status === OrderStatus.CANCELLED
  ) {
    return null;
  }

  const daysLeft = differenceInCalendarDays(
    parseISO(order.dueDate, { in: vnZone }),
    new Date(),
  );

  if (daysLeft < 0) {
    return `Trễ ${Math.abs(daysLeft)} ngày`;
  }

  return daysLeft === 0 ? 'Hôm nay' : `Còn ${daysLeft} ngày`;
}

type OrderDetailSummaryCardProps = {
  order: OrderDetail;
  items: OrderItem[];
};

// Identity + action buttons + a 2x3 meta grid beside the 4 stat tiles — the
// block a reader scans first. A plain <section> (same shell as
// ProductDetailPage's own top section) rather than the shadcn Card
// component — its padding lives on this inner wrapper instead of Card's
// own --card-spacing, same idiom as the old OrderDetailHeader.
export function OrderDetailSummaryCard({
  order,
  items,
}: OrderDetailSummaryCardProps) {
  const dueDateNote = formatDueDateNote(order);
  const deliveryTone = resolveDeliveryTone(order);

  return (
    <section className="overflow-hidden rounded-lg bg-card shadow-card">
      <div className="space-y-5 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <Link
              to="/manage/orders"
              search={{ page: 1, limit: 10 }}
              className="-ml-1.5 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground print:hidden"
              aria-label="Quay lại danh sách đơn hàng"
            >
              <AltArrowLeft className="size-4" />
            </Link>

            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h2 className="min-w-0 truncate font-mono text-lg leading-snug font-medium text-foreground sm:text-xl">
                  {order.code}
                </h2>
                <OrderStatusBadge tone={order.status} />
                {order.expired ? <OrderStatusBadge tone={overdueTone} /> : null}
              </div>
              <p className="text-xs text-muted-foreground">
                Tạo bởi{' '}
                <span className="font-medium text-foreground">
                  {order.creatorBy?.fullName ?? 'Hệ thống'}
                </span>{' '}
                ·{' '}
                {format(
                  parseISO(order.createdAt, { in: vnZone }),
                  'dd/MM/yyyy HH:mm',
                )}
              </p>
            </div>
          </div>

          <OrderDetailActions order={order} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetaField
              label="Khách hàng"
              value={order.customer?.name ?? '--'}
            />
            <MetaField
              label="Điện thoại KH"
              value={order.customer?.phoneNumber ?? '—'}
            />
            <MetaField
              label="Ngày đặt hàng"
              value={format(
                parseISO(order.orderDate, { in: vnZone }),
                'dd/MM/yyyy',
              )}
            />
            <MetaField
              label="Ngày giao hàng"
              value={
                order.dueDate ? (
                  <span className={deliveryToneClassName[deliveryTone]}>
                    {format(
                      parseISO(order.dueDate, { in: vnZone }),
                      'dd/MM/yyyy',
                    )}
                    {dueDateNote ? ` (${dueDateNote})` : ''}
                  </span>
                ) : (
                  'Chưa xác định'
                )
              }
            />
            <MetaField
              label="Điều khoản thanh toán"
              value={
                order.paymentTerm
                  ? paymentTermShortLabels[order.paymentTerm]
                  : '—'
              }
            />
          </div>

          <OrderDetailStatTiles order={order} items={items} />
        </div>
      </div>
    </section>
  );
}

type MetaFieldProps = {
  label: string;
  value: ReactNode;
};

function MetaField({ label, value }: MetaFieldProps) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}
