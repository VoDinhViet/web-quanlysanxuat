import { useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { Surface } from '@/components/shared/layouts/Surface';
import {
  outsourcingOrderItemsQueryOptions,
  outsourcingOrderQueryOptions,
} from '@/features/outsourcing-orders/api/options';
import { OutsourcingOrderInfoCard } from '@/features/outsourcing-orders/components/composites/OutsourcingOrderInfoCard';
import { OutsourcingOrderItemsCard } from '@/features/outsourcing-orders/components/composites/OutsourcingOrderItemsCard';
import { OutsourcingOrderRejectionNotice } from '@/features/outsourcing-orders/components/composites/OutsourcingOrderRejectionNotice';
import { OutsourcingOrderDetailHeader } from '@/features/outsourcing-orders/components/layouts/OutsourcingOrderDetailHeader';

export function OutsourcingOrderDetailPage() {
  const { outsourcingOrderId } = useParams({
    from: '/(authed)/manage_/outsourcing-orders_/$outsourcingOrderId',
  });

  const { data: order } = useSuspenseQuery(
    outsourcingOrderQueryOptions(outsourcingOrderId),
  );
  const { data: items } = useSuspenseQuery(
    outsourcingOrderItemsQueryOptions(outsourcingOrderId),
  );

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Chi tiết phiếu gửi gia công ngoài"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Gia công ngoài' },
          {
            label: 'Xuất đi gia công (OS-OUT)',
            href: '/manage/outsourcing-orders',
          },
          { label: order.code },
        ]}
      />

      <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
        <Surface>
          <OutsourcingOrderDetailHeader order={order} />
        </Surface>

        <OutsourcingOrderRejectionNotice order={order} />
        <OutsourcingOrderInfoCard order={order} />
        <OutsourcingOrderItemsCard items={items} />
      </div>
    </main>
  );
}
