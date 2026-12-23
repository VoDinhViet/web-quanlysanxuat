import { DangerTriangle } from '@solar-icons/react';
import { format, parseISO } from 'date-fns';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { vnZone } from '@/lib/time';
import type { OrderDetail } from '@/lib/types/order.type';
import { OrderStatus } from '@/lib/types/order.type';

type OrderRejectionNoticeProps = {
  order: OrderDetail;
};

export function OrderRejectionNotice({ order }: OrderRejectionNoticeProps) {
  const isRejected = order.status === OrderStatus.REJECTED;
  const isPastRejection = order.status === OrderStatus.DRAFT;

  if ((!isRejected && !isPastRejection) || !order.rejectionReason) {
    return null;
  }

  return (
    <Alert className="border-destructive/30 bg-destructive/5 text-destructive">
      <DangerTriangle />
      <AlertTitle>
        {isRejected ? 'Đơn hàng bị từ chối' : 'Đơn hàng từng bị từ chối'}
      </AlertTitle>
      <AlertDescription className="text-foreground">
        {order.rejectionReason}
        {order.rejecterBy && order.rejectedAt ? (
          <span className="mt-1 block text-xs text-muted-foreground">
            {order.rejecterBy.fullName} ·{' '}
            {format(
              parseISO(order.rejectedAt, { in: vnZone }),
              'dd/MM/yyyy HH:mm',
            )}
          </span>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
