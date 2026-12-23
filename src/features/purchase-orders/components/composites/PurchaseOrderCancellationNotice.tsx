import { StatusNotice } from '@/components/shared/composites/StatusNotice';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';
import { PurchaseOrderStatus } from '@/lib/types/purchase-order.type';

type PurchaseOrderCancellationNoticeProps = {
  purchaseOrder: PurchaseOrderDetail;
};

export function PurchaseOrderCancellationNotice({
  purchaseOrder,
}: PurchaseOrderCancellationNoticeProps) {
  if (
    purchaseOrder.status !== PurchaseOrderStatus.CANCELLED ||
    !purchaseOrder.cancellationReason
  ) {
    return null;
  }

  return (
    <StatusNotice
      title="Đơn đặt hàng NCC đã bị huỷ"
      reason={purchaseOrder.cancellationReason}
      actorName={purchaseOrder.cancellerBy?.fullName}
      timestamp={purchaseOrder.cancelledAt}
    />
  );
}
