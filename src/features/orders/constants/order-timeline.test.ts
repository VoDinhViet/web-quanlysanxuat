import { describe, expect, it } from 'vitest';
import { buildOrderTimeline } from '@/features/orders/constants/order-timeline';
import type { OrderDetail } from '@/lib/types/order.type';
import { OrderStatus } from '@/lib/types/order.type';

const buildOrder = (overrides: Partial<OrderDetail>) =>
  ({
    status: OrderStatus.IN_PROGRESS,
    createdAt: '2026-12-28T08:20:00.000Z',
    updatedAt: '2026-12-31T04:00:00.000Z',
    creatorBy: { fullName: 'Người tạo' },
    approvedAt: '2026-12-30T01:11:00.000Z',
    approverBy: { fullName: 'Người duyệt' },
    rejectedAt: null,
    rejecterBy: null,
    rejectionReason: null,
    completedAt: null,
    completionReason: null,
    isProductionCompleted: false,
    ...overrides,
  }) as OrderDetail;

const stepStates = (overrides: Partial<OrderDetail>) =>
  Object.fromEntries(
    buildOrderTimeline(buildOrder(overrides)).map(({ key, state }) => [
      key,
      state,
    ]),
  );

const findStep = (overrides: Partial<OrderDetail>, stepKey: string) =>
  buildOrderTimeline(buildOrder(overrides)).find(({ key }) => key === stepKey);

describe('buildOrderTimeline', () => {
  it('stays on production while a production order is still open', () => {
    expect(stepStates({ isProductionCompleted: false })).toMatchObject({
      production: 'current',
      delivery: 'upcoming',
      completed: 'upcoming',
    });
    expect(findStep({}, 'delivery')?.detail).toBeNull();
  });

  it('moves to delivery once every production order is completed', () => {
    expect(stepStates({ isProductionCompleted: true })).toMatchObject({
      production: 'done',
      delivery: 'current',
      completed: 'upcoming',
    });
    expect(findStep({ isProductionCompleted: true }, 'delivery')?.detail).toBe(
      'Đã xong sản xuất, đơn hoàn thành khi giao đủ hàng',
    );
  });

  it('marks every step done when the order is fully delivered', () => {
    const states = stepStates({
      status: OrderStatus.COMPLETED,
      completedAt: '2026-12-31T05:00:00.000Z',
      isProductionCompleted: true,
    });

    expect(new Set(Object.values(states))).toEqual(new Set(['done']));
    expect(Object.keys(states)).toEqual([
      'created',
      'submitted',
      'approved',
      'production',
      'delivery',
      'completed',
    ]);
  });

  it('leaves delivery out when the order was closed by hand', () => {
    const closedByHand = {
      status: OrderStatus.COMPLETED,
      completedAt: '2026-12-31T05:00:00.000Z',
      completionReason: 'Khách nhận thiếu',
    };

    expect(findStep(closedByHand, 'delivery')).toBeUndefined();
    expect(findStep(closedByHand, 'completed')).toMatchObject({
      state: 'done',
      detail: 'Khách nhận thiếu',
    });
  });

  it.each([
    OrderStatus.DRAFT,
    OrderStatus.PENDING_CONFIRMATION,
    OrderStatus.AWAITING_PRODUCTION,
  ])('keeps production and delivery upcoming for a %s order', (status) => {
    expect(stepStates({ status })).toMatchObject({
      production: 'upcoming',
      delivery: 'upcoming',
      completed: 'upcoming',
    });
  });

  it('shows only the cancellation of a cancelled order', () => {
    expect(stepStates({ status: OrderStatus.CANCELLED })).toEqual({
      created: 'done',
      cancelled: 'cancelled',
    });
  });

  it('never shows more than one current step', () => {
    for (const status of Object.values(OrderStatus)) {
      for (const isProductionCompleted of [true, false]) {
        const currentSteps = Object.values(
          stepStates({ status, isProductionCompleted }),
        ).filter((state) => state === 'current');

        expect(currentSteps.length).toBeLessThanOrEqual(1);
      }
    }
  });
});
