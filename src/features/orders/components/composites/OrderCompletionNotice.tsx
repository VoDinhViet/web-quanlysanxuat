import { CheckCircle } from '@solar-icons/react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { OrderDetail } from '@/lib/types/order.type';
import { OrderStatus } from '@/lib/types/order.type';

type OrderCompletionNoticeProps = {
  order: OrderDetail;
};

// Only an order closed by hand carries a completionReason; one completed by full delivery shows
// nothing here.
export function OrderCompletionNotice({ order }: OrderCompletionNoticeProps) {
  if (order.status !== OrderStatus.COMPLETED || !order.completionReason) {
    return null;
  }

  return (
    <Alert className="border-success/30 bg-success/5 text-success">
      <CheckCircle />
      <AlertTitle>Đơn hàng được hoàn thành bằng tay</AlertTitle>
      <AlertDescription className="text-foreground">
        {order.completionReason}
      </AlertDescription>
    </Alert>
  );
}
