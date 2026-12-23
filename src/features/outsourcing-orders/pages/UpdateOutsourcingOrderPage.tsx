import { useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';
import { format, parseISO } from 'date-fns';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import {
  outsourcingOrderItemsQueryOptions,
  outsourcingOrderQueryOptions,
} from '@/features/outsourcing-orders/api/options';
import { OutsourcingOrderForm } from '@/features/outsourcing-orders/components/sections/OutsourcingOrderForm';
import { StandaloneOutsourcingOrderForm } from '@/features/outsourcing-orders/components/sections/StandaloneOutsourcingOrderForm';
import type { CreateOutsourcingOrderSchema } from '@/features/outsourcing-orders/schemas/create-outsourcing-order.schema';
import type { StandaloneOutsourcingOrderSchema } from '@/features/outsourcing-orders/schemas/standalone-outsourcing-order.schema';
import { vnZone } from '@/lib/time';
import type {
  OutsourcingOrderDetail,
  OutsourcingOrderItem,
} from '@/lib/types/outsourcing-order.type';
import { OutsourcingOrderOrigin } from '@/lib/types/outsourcing-order.type';

function toDateInputValue(isoDate: string): string {
  return format(parseISO(isoDate, { in: vnZone }), 'yyyy-MM-dd');
}

function toFormValues(
  order: OutsourcingOrderDetail,
  orderItems: OutsourcingOrderItem[],
): CreateOutsourcingOrderSchema {
  return {
    supplierId: order.supplier.id,
    sendDate: toDateInputValue(order.sendDate),
    expectedReturnDate: order.expectedReturnDate
      ? toDateInputValue(order.expectedReturnDate)
      : '',
    note: order.note ?? '',
    items: orderItems.flatMap((orderItem) => {
      if (
        !orderItem.productionJobOperationId ||
        !orderItem.productionJobBomItemId ||
        !orderItem.productionJob
      ) {
        return [];
      }

      const plannedQuantity = orderItem.plannedQuantity ?? 0;

      return [
        {
          productionJobOperationId: orderItem.productionJobOperationId,
          productionJobBomItemId: orderItem.productionJobBomItemId,
          itemId: orderItem.item?.id ?? null,
          job: orderItem.productionJob,
          bomItem: { code: orderItem.itemCode, name: orderItem.itemName },
          operation: {
            operationId: orderItem.operationId,
            code: orderItem.operationCode,
            name: orderItem.operationName,
          },
          unit: orderItem.unit,
          image: orderItem.image,
          plannedQuantity,
          sentQuantity: orderItem.sentByOtherOrdersQuantity,
          remainingQuantity:
            plannedQuantity - orderItem.sentByOtherOrdersQuantity,
          quantity: orderItem.quantity,
          weight: orderItem.weight ?? undefined,
          area: orderItem.area ?? undefined,
          note: orderItem.note ?? '',
        },
      ];
    }),
  };
}

function toStandaloneFormValues(
  order: OutsourcingOrderDetail,
  orderItems: OutsourcingOrderItem[],
): StandaloneOutsourcingOrderSchema {
  return {
    supplierId: order.supplier.id,
    operationId: orderItems.at(0)?.operationId ?? '',
    sendDate: toDateInputValue(order.sendDate),
    expectedReturnDate: order.expectedReturnDate
      ? toDateInputValue(order.expectedReturnDate)
      : '',
    note: order.note ?? '',
    items: orderItems.map((orderItem) => ({
      itemCode: orderItem.itemCode,
      itemName: orderItem.itemName,
      unitId: orderItem.unit?.id ?? '',
      quantity: orderItem.quantity,
      weight: orderItem.weight ?? undefined,
      area: orderItem.area ?? undefined,
      note: orderItem.note ?? '',
    })),
  };
}

export function UpdateOutsourcingOrderPage() {
  const { outsourcingOrderId } = useParams({
    from: '/(authed)/manage_/outsourcing-orders_/$outsourcingOrderId_/update',
  });

  const { data: order } = useSuspenseQuery(
    outsourcingOrderQueryOptions(outsourcingOrderId),
  );
  const { data: orderItems } = useSuspenseQuery(
    outsourcingOrderItemsQueryOptions(outsourcingOrderId),
  );

  const supplierOption = {
    value: order.supplier.id,
    label: order.supplier.name,
  };
  const firstOrderItem = orderItems.at(0);
  const operationOption = {
    value: firstOrderItem?.operationId ?? '',
    label: firstOrderItem?.operationName ?? '',
  };

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title={`Sửa phiếu ${order.code}`}
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Gia công ngoài', href: '/manage/outsourcing-orders' },
          {
            label: 'Xuất đi gia công (OS-OUT)',
            href: '/manage/outsourcing-orders',
          },
          { label: order.code },
          { label: 'Sửa' },
        ]}
      />

      <div className="w-full p-4 sm:p-5 lg:p-6">
        {order.origin === OutsourcingOrderOrigin.MANUAL ? (
          <StandaloneOutsourcingOrderForm
            editing={{
              outsourcingOrderId,
              defaultValues: toStandaloneFormValues(order, orderItems),
              supplierOption,
              operationOption,
            }}
          />
        ) : (
          <OutsourcingOrderForm
            editing={{
              outsourcingOrderId,
              defaultValues: toFormValues(order, orderItems),
              supplierOption,
            }}
          />
        )}
      </div>
    </main>
  );
}
