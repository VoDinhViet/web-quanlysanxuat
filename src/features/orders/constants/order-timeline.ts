import type { OrderDetail } from '@/lib/types/order.type';
import { OrderStatus } from '@/lib/types/order.type';
import type { TimelineStep } from '@/lib/types/timeline.type';

export function buildOrderTimeline(order: OrderDetail): TimelineStep[] {
  const creatorName = order.creatorBy?.fullName ?? 'Hệ thống';

  if (order.status === OrderStatus.CANCELLED) {
    return [
      {
        key: 'created',
        label: 'Tạo đơn hàng',
        state: 'done',
        timestamp: order.createdAt,
        actor: creatorName,
        detail: null,
      },
      {
        key: 'cancelled',
        label: 'Đơn hàng đã hủy',
        state: 'cancelled',
        timestamp: order.updatedAt,
        actor: null,
        detail: null,
      },
    ];
  }

  const isRejected =
    (order.status === OrderStatus.REJECTED ||
      order.status === OrderStatus.DRAFT) &&
    order.rejectedAt !== null;
  const isApproved = order.approvedAt !== null;
  const isProducing = order.status === OrderStatus.IN_PROGRESS;
  const isCompleted = order.status === OrderStatus.COMPLETED;

  const steps: TimelineStep[] = [
    {
      key: 'created',
      label: 'Tạo đơn hàng',
      state: 'done',
      timestamp: order.createdAt,
      actor: creatorName,
      detail: null,
    },
    {
      key: 'submitted',
      label: 'Gửi duyệt',
      state:
        order.status !== OrderStatus.DRAFT || isRejected ? 'done' : 'current',
      timestamp: null,
      actor: null,
      detail: null,
    },
  ];

  if (isRejected) {
    steps.push({
      key: 'rejected',
      label: 'Bị từ chối',
      state: 'cancelled',
      timestamp: order.rejectedAt,
      actor: order.rejecterBy?.fullName ?? null,
      detail: order.rejectionReason,
    });
  }

  steps.push(
    {
      key: 'approved',
      label: 'Duyệt đơn hàng',
      state: isApproved
        ? 'done'
        : order.status === OrderStatus.PENDING_CONFIRMATION
          ? 'current'
          : 'upcoming',
      timestamp: order.approvedAt,
      actor: order.approverBy?.fullName ?? null,
      detail: null,
    },
    {
      key: 'production',
      label: 'Sản xuất',
      state: isCompleted ? 'done' : isProducing ? 'current' : 'upcoming',
      timestamp: null,
      actor: null,
      detail: null,
    },
    {
      key: 'completed',
      label: 'Hoàn thành đơn hàng',
      state: isCompleted ? 'done' : 'upcoming',
      timestamp: isCompleted ? (order.completedAt ?? order.updatedAt) : null,
      actor: null,
      detail: isCompleted ? order.completionReason : null,
    },
  );

  return steps;
}
