import { StatusNotice } from '@/components/shared/composites/StatusNotice';
import type { PurchaseRequestDetail } from '@/lib/types/purchase-request.type';

type PurchaseRequestArchiveNoticeProps = {
  purchaseRequest: PurchaseRequestDetail;
};

// Neutral tone: archiving is bookkeeping, not a failure like a rejection. Stays through every
// status because archiving never changes `status`.
export function PurchaseRequestArchiveNotice({
  purchaseRequest,
}: PurchaseRequestArchiveNoticeProps) {
  if (!purchaseRequest.archivedAt || !purchaseRequest.archiveReason) {
    return null;
  }

  return (
    <StatusNotice
      tone="neutral"
      title="Đề xuất đã lưu trữ"
      reason={purchaseRequest.archiveReason}
      actorName={purchaseRequest.archiverBy?.fullName}
      timestamp={purchaseRequest.archivedAt}
      extra={
        <p className="text-xs text-muted-foreground">
          Đề xuất chỉ xem được. Bỏ lưu trữ để sửa, gửi duyệt hoặc xóa.
        </p>
      }
    />
  );
}
