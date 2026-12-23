import { useQuery } from '@tanstack/react-query';
import { addDays, format } from 'date-fns';

import { outboundOrdersQueryOptions } from '@/features/outbound-orders/api';
import { vnZone } from '@/lib/time';
import { OutboundOrderStatus } from '@/lib/types/outbound-order.type';

const UPCOMING_WINDOW_DAYS = 3;

export function upcomingDeliveriesQueryOptions() {
  const today = vnZone(Date.now());
  const windowEnd = addDays(today, UPCOMING_WINDOW_DAYS);

  return outboundOrdersQueryOptions({
    page: 1,
    limit: 50,
    status: OutboundOrderStatus.PENDING_DELIVERY,
    startDate: format(today, 'yyyy-MM-dd'),
    endDate: format(windowEnd, 'yyyy-MM-dd'),
  });
}

export function useUpcomingDeliveries() {
  const query = useQuery(upcomingDeliveriesQueryOptions());

  const sorted = [...(query.data?.data ?? [])].sort((a, b) =>
    a.fulfillmentDate.localeCompare(b.fulfillmentDate),
  );

  return {
    top5: sorted.slice(0, 5),
    total: query.data?.pagination.totalRecords ?? 0,
    isPending: query.isPending,
    isError: query.isError,
  };
}
