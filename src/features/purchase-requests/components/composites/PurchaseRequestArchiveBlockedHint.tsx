import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import type { PurchaseRequestDetail } from '@/lib/types/purchase-request.type';

type PurchaseRequestArchiveBlockedHintProps = {
  purchaseRequest: PurchaseRequestDetail;
};

// Replaces the hidden "Lưu trữ" button with the reason it is not offered: the quotations and
// purchase orders still holding lines of this approved request.
export function PurchaseRequestArchiveBlockedHint({
  purchaseRequest,
}: PurchaseRequestArchiveBlockedHintProps) {
  const { archiveBlockedBy } = purchaseRequest;

  if (purchaseRequest.archivedAt || archiveBlockedBy.length === 0) {
    return null;
  }

  return (
    <PermissionGate permission="purchase-requests:approve">
      <p className="text-xs text-muted-foreground">
        Chưa lưu trữ được: còn dòng trong{' '}
        {archiveBlockedBy.map((document) => document.code).join(', ')}. Hủy hoặc
        đóng các chứng từ này, hoặc đánh "Không mua" các dòng liên quan, rồi lưu
        trữ.
      </p>
    </PermissionGate>
  );
}
