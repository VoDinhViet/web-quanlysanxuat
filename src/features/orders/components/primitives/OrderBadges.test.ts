import { describe, expect, it } from 'vitest';

import {
  orderBadgeLabels,
  resolveOrderTone,
} from '@/features/orders/components/primitives/OrderBadges';
import { OrderStatus } from '@/lib/types/order.type';

function labelOf(status: OrderStatus, isProductionCompleted: boolean) {
  return orderBadgeLabels[resolveOrderTone({ status, isProductionCompleted })];
}

describe('resolveOrderTone', () => {
  it('shows an order as waiting for delivery once its production is finished', () => {
    expect(labelOf(OrderStatus.IN_PROGRESS, true)).toBe('Chờ giao hàng');
  });

  it('keeps an order in progress while production is open', () => {
    expect(labelOf(OrderStatus.IN_PROGRESS, false)).toBe('Đang thực hiện');
  });

  it('shows a delivered order as completed', () => {
    expect(labelOf(OrderStatus.COMPLETED, true)).toBe('Hoàn thành');
  });

  it('keeps the own label of every other status', () => {
    for (const status of Object.values(OrderStatus)) {
      if (status !== OrderStatus.IN_PROGRESS) {
        expect(resolveOrderTone({ status, isProductionCompleted: true })).toBe(
          status,
        );
      }
    }
  });
});
