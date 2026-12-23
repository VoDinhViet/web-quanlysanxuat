import type { PurchaseQuotationDetail } from '@/lib/types/purchase-quotation.type';
import { PurchaseQuotationStatus } from '@/lib/types/purchase-quotation.type';
import type { TimelineStep } from '@/lib/types/timeline.type';

export function buildQuotationTimeline(
  purchaseQuotation: PurchaseQuotationDetail,
): TimelineStep[] {
  const creatorName = purchaseQuotation.creatorBy?.fullName ?? 'Hệ thống';

  if (
    purchaseQuotation.status === PurchaseQuotationStatus.REJECTED ||
    purchaseQuotation.status === PurchaseQuotationStatus.CANCELLED
  ) {
    const isCancelled =
      purchaseQuotation.status === PurchaseQuotationStatus.CANCELLED;

    return [
      {
        key: 'created',
        label: 'Tạo báo giá',
        state: 'done',
        timestamp: purchaseQuotation.createdAt,
        actor: creatorName,
        detail: null,
      },
      {
        key: 'sent',
        label: 'Gửi duyệt',
        state: 'done',
        timestamp: purchaseQuotation.sentAt,
        actor: purchaseQuotation.senderBy?.fullName ?? null,
        detail: null,
      },
      ...(isCancelled
        ? [
            {
              key: 'approved',
              label: 'Đã duyệt',
              state: 'done' as const,
              timestamp: purchaseQuotation.approvedAt,
              actor: purchaseQuotation.approverBy?.fullName ?? null,
              detail: null,
            },
          ]
        : []),
      {
        key: 'rejected',
        label: isCancelled ? 'Đã huỷ' : 'Không duyệt',
        state: 'cancelled',
        timestamp: purchaseQuotation.cancelledAt,
        actor: purchaseQuotation.cancellerBy?.fullName ?? null,
        detail: purchaseQuotation.cancellationReason,
      },
    ];
  }

  const sentDone = purchaseQuotation.status !== PurchaseQuotationStatus.DRAFT;
  const isApprovedNow =
    purchaseQuotation.status === PurchaseQuotationStatus.APPROVED;

  return [
    {
      key: 'created',
      label: 'Tạo báo giá',
      state: 'done',
      timestamp: purchaseQuotation.createdAt,
      actor: creatorName,
      detail: null,
    },
    {
      key: 'sent',
      label: 'Gửi duyệt',
      state: sentDone ? 'done' : 'current',
      timestamp: sentDone ? purchaseQuotation.sentAt : null,
      actor: sentDone ? (purchaseQuotation.senderBy?.fullName ?? null) : null,
      detail: null,
    },
    {
      key: 'approved',
      label: 'Duyệt báo giá',
      state: isApprovedNow ? 'done' : sentDone ? 'current' : 'upcoming',
      timestamp: isApprovedNow ? purchaseQuotation.approvedAt : null,
      actor: isApprovedNow
        ? (purchaseQuotation.approverBy?.fullName ?? null)
        : null,
      detail: null,
    },
  ];
}
