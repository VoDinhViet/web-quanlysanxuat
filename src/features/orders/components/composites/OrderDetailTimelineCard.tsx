import { Route } from '@solar-icons/react';

import { TimelineCard } from '@/components/shared/composites/TimelineCard';
import { buildOrderTimeline } from '@/features/orders/constants/order-timeline';
import type { OrderDetail } from '@/lib/types/order.type';

type OrderDetailTimelineCardProps = {
  order: OrderDetail;
};

export function OrderDetailTimelineCard({
  order,
}: OrderDetailTimelineCardProps) {
  return (
    <TimelineCard
      icon={Route}
      title="Quy trình đơn hàng"
      steps={buildOrderTimeline(order)}
      noteToneClassName="text-primary"
      className="h-fit"
    />
  );
}
