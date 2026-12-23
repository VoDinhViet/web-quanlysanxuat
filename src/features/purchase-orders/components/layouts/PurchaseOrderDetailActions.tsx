import { CheckCircle, CloseCircle, Lock } from '@solar-icons/react';

import { useServerFn } from '@tanstack/react-start';
import { PdfExportActions } from '@/components/shared/composites/PdfExportActions';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button } from '@/components/ui/button';
import { exportPurchaseOrderPdf } from '@/features/purchase-orders/api/server-functions/export-purchase-order-pdf.api';
import { PurchaseOrderCancelDialog } from '@/features/purchase-orders/components/composites/PurchaseOrderCancelDialog';
import { PurchaseOrderCloseDialog } from '@/features/purchase-orders/components/composites/PurchaseOrderCloseDialog';
import { PurchaseOrderConfirmDialog } from '@/features/purchase-orders/components/composites/PurchaseOrderConfirmDialog';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';
import {
  PurchaseOrderProgress,
  PurchaseOrderStatus,
} from '@/lib/types/purchase-order.type';

type PurchaseOrderDetailActionsProps = {
  purchaseOrder: PurchaseOrderDetail;
};

export function PurchaseOrderDetailActions({
  purchaseOrder,
}: PurchaseOrderDetailActionsProps) {
  const exportPurchaseOrderPdfFn = useServerFn(exportPurchaseOrderPdf);
  const isConfirmable =
    purchaseOrder.status === PurchaseOrderStatus.PENDING_CONFIRMATION &&
    purchaseOrder.expectedDate !== null &&
    purchaseOrder.items.every((item) => item.unitPrice !== null);

  const hasReceivedGoods = purchaseOrder.items.some(
    (item) => item.receivedQuantity > 0,
  );

  const receiptsBlockingCancel = purchaseOrder.cancelBlockedBy
    .map((receipt) => receipt.code)
    .join(', ');
  const cancelBlockedReason = receiptsBlockingCancel
    ? `Còn phiếu nhập đã xác nhận nhưng chưa ghi sổ: ${receiptsBlockingCancel}`
    : undefined;

  return (
    <div className="flex shrink-0 flex-col items-end gap-1.5">
      <div className="flex items-center gap-2">
        <PdfExportActions
          fetchPdf={() =>
            exportPurchaseOrderPdfFn({
              data: { purchaseOrderId: purchaseOrder.id },
            })
          }
          permission="purchasing:read"
          documentName="đơn đặt hàng"
          formCode="BM 07-02"
        />

        {purchaseOrder.status === PurchaseOrderStatus.PENDING_CONFIRMATION && (
          <PermissionGate permission="purchasing:update">
            <PurchaseOrderConfirmDialog
              purchaseOrder={purchaseOrder}
              trigger={
                <Button type="button" disabled={!isConfirmable}>
                  <CheckCircle className="size-4" />
                  Xác nhận đặt hàng
                </Button>
              }
            />
          </PermissionGate>
        )}

        {(purchaseOrder.canClose ||
          purchaseOrder.closeBlockedBy.length > 0) && (
          <PermissionGate permission="purchasing:approve">
            <PurchaseOrderCloseDialog
              purchaseOrder={purchaseOrder}
              trigger={
                <Button
                  type="button"
                  variant="outline"
                  disabled={!purchaseOrder.canClose}
                  title={
                    purchaseOrder.canClose
                      ? 'Chốt phần đã nhập, bỏ phần chưa về'
                      : `Còn phiếu nhập chưa ghi sổ: ${purchaseOrder.closeBlockedBy
                          .map((receipt) => receipt.code)
                          .join(', ')}`
                  }
                >
                  <Lock className="size-4" />
                  Đóng sớm PO
                </Button>
              }
            />
          </PermissionGate>
        )}

        {purchaseOrder.status !== PurchaseOrderStatus.CANCELLED &&
          purchaseOrder.progress !== PurchaseOrderProgress.COMPLETED &&
          !hasReceivedGoods && (
            <PermissionGate permission="purchasing:approve">
              <PurchaseOrderCancelDialog
                purchaseOrder={purchaseOrder}
                trigger={
                  <Button
                    type="button"
                    variant="outline"
                    className="border-destructive/40 text-destructive"
                    disabled={cancelBlockedReason !== undefined}
                    title={cancelBlockedReason}
                  >
                    <CloseCircle className="size-4" />
                    Huỷ PO
                  </Button>
                }
              />
            </PermissionGate>
          )}
      </div>

      {purchaseOrder.status === PurchaseOrderStatus.PENDING_CONFIRMATION &&
        !isConfirmable && (
          <p className="max-w-64 text-right text-xs text-muted-foreground">
            Cần nhập ngày giao dự kiến và đơn giá cho mọi dòng trước khi xác
            nhận.
          </p>
        )}
    </div>
  );
}
