import { StatusNotice } from '@/components/shared/composites/StatusNotice';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';

type PurchaseOrderClosureNoticeProps = {
  purchaseOrder: PurchaseOrderDetail;
};

export function PurchaseOrderClosureNotice({
  purchaseOrder,
}: PurchaseOrderClosureNoticeProps) {
  if (!purchaseOrder.closedAt) {
    return null;
  }

  return (
    <StatusNotice
      tone="neutral"
      title="Đơn đặt hàng NCC đã đóng sớm"
      reason={
        purchaseOrder.closureReason ??
        'Số lượng từng dòng đã được chốt theo số thực nhập.'
      }
      actorName={purchaseOrder.closerBy?.fullName}
      timestamp={purchaseOrder.closedAt}
    />
  );
}
