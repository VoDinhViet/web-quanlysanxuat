import { StatusNotice } from '@/components/shared/composites/StatusNotice';
import type { PurchaseRequestDetail } from '@/lib/types/purchase-request.type';
import { PurchaseRequestStatus } from '@/lib/types/purchase-request.type';

type PurchaseRequestRejectionNoticeProps = {
  purchaseRequest: PurchaseRequestDetail;
};

export function PurchaseRequestRejectionNotice({
  purchaseRequest,
}: PurchaseRequestRejectionNoticeProps) {
  const isUnresolved =
    purchaseRequest.status === PurchaseRequestStatus.REJECTED ||
    purchaseRequest.status === PurchaseRequestStatus.DRAFT;

  if (!isUnresolved || !purchaseRequest.rejectionReason) {
    return null;
  }

  return (
    <StatusNotice
      title="Đề xuất bị từ chối"
      reason={purchaseRequest.rejectionReason}
      actorName={purchaseRequest.rejecterBy?.fullName}
      timestamp={purchaseRequest.rejectedAt}
      extra={
        purchaseRequest.status === PurchaseRequestStatus.REJECTED ? (
          <p className="text-xs text-muted-foreground">
            Chỉnh sửa vật tư bên dưới rồi bấm "Gửi duyệt lại", hoặc xóa đề xuất
            này.
          </p>
        ) : null
      }
    />
  );
}
