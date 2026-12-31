import {
  AltArrowDown,
  CheckCircle,
  CloseCircle,
  DocumentText,
  FileDownload,
  Printer,
  Wallet,
} from '@solar-icons/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button, LinkButton } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cancelInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/cancel-inventory-receipt.api';
import { closeReceivedPurchaseOrder } from '@/features/inventory-receipts/api/server-functions/close-received-purchase-order.api';
import { confirmInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/confirm-inventory-receipt.api';
import { exportInventoryReceiptPdf } from '@/features/inventory-receipts/api/server-functions/export-inventory-receipt-pdf.api';
import { postInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/post-inventory-receipt.api';
import { ClosePurchaseOrdersField } from '@/features/inventory-receipts/components/composites/ClosePurchaseOrdersField';
import { PostProductReceiptDialog } from '@/features/inventory-receipts/components/composites/PostProductReceiptDialog';
import {
  downloadBase64File,
  PDF_MIME_TYPE,
  printBase64Pdf,
} from '@/lib/download-file';
import type { InventoryReceiptDetail } from '@/lib/types/inventory-receipt.type';
import {
  InventoryReceiptStatus,
  InventoryReceiptType,
  ReceiptStockKind,
} from '@/lib/types/inventory-receipt.type';

type InventoryReceiptDetailActionsProps = {
  inventoryReceipt: InventoryReceiptDetail;
};

type ConfirmAction = 'confirm' | 'post' | 'cancel' | null;

export function InventoryReceiptDetailActions({
  inventoryReceipt,
}: InventoryReceiptDetailActionsProps) {
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const queryClient = useQueryClient();
  const confirmInventoryReceiptFn = useServerFn(confirmInventoryReceipt);
  const postInventoryReceiptFn = useServerFn(postInventoryReceipt);
  const cancelInventoryReceiptFn = useServerFn(cancelInventoryReceipt);

  const exportInventoryReceiptPdfFn = useServerFn(exportInventoryReceiptPdf);

  const { id: receiptId, stockKind } = inventoryReceipt;
  const isProductReceipt = stockKind === ReceiptStockKind.PRODUCT;
  const needsCounting =
    isProductReceipt &&
    inventoryReceipt.receiptType === InventoryReceiptType.PRODUCTION;
  const isCountingPost = confirmAction === 'post' && needsCounting;
  const hasUnbilledGoods = inventoryReceipt.items.some(
    (item) => (item.unbilledQuantity ?? 0) > 0,
  );
  const readPermission = isProductReceipt
    ? 'finished-goods-receipts:read'
    : 'inventory:read';
  const updatePermission = isProductReceipt
    ? 'finished-goods-receipts:update'
    : 'inventory:update';

  const { mutateAsync: fetchPdf, isPending: isFetchingPdf } = useMutation({
    mutationFn: () =>
      exportInventoryReceiptPdfFn({ data: { receiptId, stockKind } }),
  });

  const handlePrint = () => {
    toast.promise(
      fetchPdf().then(({ base64 }) => {
        printBase64Pdf(base64);
      }),
      {
        loading: 'Đang tải dữ liệu in...',
        success: 'Đã mở bản in phiếu nhập kho',
        error: (error) => error.message || 'In thất bại',
      },
    );
  };

  const handleExportPdf = () => {
    toast.promise(
      fetchPdf().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, PDF_MIME_TYPE);
      }),
      {
        loading: 'Đang tạo phiếu nhập kho...',
        success: 'Đã xuất phiếu nhập kho',
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
      queryClient.invalidateQueries({ queryKey: ['supplier-returns'] }),
      queryClient.invalidateQueries({ queryKey: ['inventory-products'] }),
      queryClient.invalidateQueries({ queryKey: ['iqc'] }),
      queryClient.invalidateQueries({ queryKey: ['ncrs'] }),
      queryClient.invalidateQueries({ queryKey: ['orders'] }),
      queryClient.invalidateQueries({ queryKey: ['production-orders'] }),
      queryClient.invalidateQueries({ queryKey: ['production-jobs'] }),
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
      queryClient.invalidateQueries({ queryKey: ['purchase-ledger'] }),
      queryClient.invalidateQueries({ queryKey: ['purchase-requests'] }),
      queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
      queryClient.invalidateQueries({ queryKey: ['reports'] }),
    ]);

  const confirmMutation = useMutation({
    mutationFn: () =>
      confirmInventoryReceiptFn({ data: { receiptId, stockKind } }),
    onSuccess: async () => {
      await invalidate();
      setConfirmAction(null);
    },
  });

  const [closingOrderIds, setClosingOrderIds] = useState<string[]>([]);
  const [closeReason, setCloseReason] = useState('');
  const closeReceivedPurchaseOrderFn = useServerFn(closeReceivedPurchaseOrder);

  const postMutation = useMutation({
    mutationFn: () =>
      postInventoryReceiptFn({ data: { receiptId, stockKind } }),
    onSuccess: async () => {
      for (const purchaseOrderId of closingOrderIds) {
        try {
          await closeReceivedPurchaseOrderFn({
            data: { purchaseOrderId, reason: closeReason },
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : '';
          toast.error(
            `Đã nhập kho nhưng chưa đóng được đơn đặt hàng: ${message}`,
          );
        }
      }
      await invalidate();
      setConfirmAction(null);
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () =>
      cancelInventoryReceiptFn({ data: { receiptId, stockKind } }),
    onSuccess: async () => {
      await invalidate();
      setConfirmAction(null);
    },
  });

  const isDraft = inventoryReceipt.status === InventoryReceiptStatus.DRAFT;
  const isPendingIqc =
    inventoryReceipt.status === InventoryReceiptStatus.PENDING_IQC;
  const isPosted = inventoryReceipt.status === InventoryReceiptStatus.POSTED;
  const isCancelled =
    inventoryReceipt.status === InventoryReceiptStatus.CANCELLED;
  const isFromOqc =
    inventoryReceipt.receiptType === InventoryReceiptType.PRODUCTION &&
    !isDraft;
  const isCancellable = !isCancelled && !isPosted && !isFromOqc;
  const canPost =
    inventoryReceipt.status === InventoryReceiptStatus.PENDING_RECEIPT ||
    inventoryReceipt.status === InventoryReceiptStatus.IQC_COMPLETED ||
    isPendingIqc;

  const activeMutation =
    confirmAction === 'confirm'
      ? confirmMutation
      : confirmAction === 'post'
        ? postMutation
        : cancelMutation;

  const closeConfirm = (open: boolean) => {
    if (!open) {
      setConfirmAction(null);
      confirmMutation.reset();
      postMutation.reset();
      cancelMutation.reset();
      setClosingOrderIds([]);
      setCloseReason('');
    }
  };

  return (
    <div className="flex shrink-0 flex-col items-end gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <PermissionGate permission={readPermission}>
          <Button
            type="button"
            variant="outline"
            disabled={isFetchingPdf}
            onClick={handlePrint}
          >
            {isFetchingPdf ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Printer className="size-4" />
            )}
            In
          </Button>
        </PermissionGate>

        <PermissionGate permission={readPermission}>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={isFetchingPdf}
                >
                  <FileDownload className="size-4" />
                  <span>Xuất</span>
                  <AltArrowDown className="size-3.5 opacity-60" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-60 p-1.5">
              <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
                Tùy chọn xuất dữ liệu
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem
                disabled={isFetchingPdf}
                onClick={handleExportPdf}
                className="flex cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 hover:bg-muted/80"
              >
                <DocumentText className="mt-0.5 size-4 shrink-0 text-rose-500" />
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-foreground">
                    Phiếu nhập kho
                  </span>
                  <span className="text-xs text-muted-foreground">
                    File tài liệu PDF
                  </span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </PermissionGate>

        {hasUnbilledGoods && inventoryReceipt.supplier && (
          <PermissionGate permission="purchasing:create">
            <LinkButton
              to="/manage/payment-requests/create"
              search={{
                supplierId: inventoryReceipt.supplier.id,
                receiptIds: [receiptId],
              }}
            >
              <Wallet className="size-4" />
              Tạo YCTT
            </LinkButton>
          </PermissionGate>
        )}

        {isDraft && (
          <PermissionGate permission={updatePermission}>
            <Button type="button" onClick={() => setConfirmAction('confirm')}>
              <CheckCircle className="size-4" />
              Xác nhận
            </Button>
          </PermissionGate>
        )}

        {canPost && (
          <PermissionGate permission={updatePermission}>
            {isPendingIqc ? (
              <DisabledAction
                label="Xác nhận nhập kho"
                hint="phiếu đang chờ IQC hoàn tất"
                size="default"
              >
                <CheckCircle className="size-4" />
                Xác nhận nhập kho
              </DisabledAction>
            ) : (
              <Button type="button" onClick={() => setConfirmAction('post')}>
                <CheckCircle className="size-4" />
                Xác nhận nhập kho
              </Button>
            )}
          </PermissionGate>
        )}

        {isCancellable && (
          <PermissionGate permission={updatePermission}>
            <Button
              type="button"
              variant="outline"
              className="border-destructive/40 text-destructive"
              onClick={() => setConfirmAction('cancel')}
            >
              <CloseCircle className="size-4" />
              Hủy phiếu
            </Button>
          </PermissionGate>
        )}
      </div>

      {isPendingIqc && (
        <p className="max-w-64 text-right text-xs text-muted-foreground">
          Chỉ nhập kho được sau khi mọi phiếu IQC của phiếu này đã hoàn tất.
        </p>
      )}

      {isCountingPost && (
        <PostProductReceiptDialog
          inventoryReceipt={inventoryReceipt}
          onClose={() => setConfirmAction(null)}
          onPosted={invalidate}
        />
      )}

      {confirmAction && !isCountingPost && (
        <Dialog open onOpenChange={closeConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {confirmAction === 'confirm'
                  ? 'Xác nhận phiếu nhập kho'
                  : confirmAction === 'post'
                    ? 'Xác nhận nhập kho'
                    : 'Hủy phiếu nhập kho'}
              </DialogTitle>
              <DialogDescription>
                {confirmAction === 'confirm' ? (
                  <>
                    Xác nhận phiếu{' '}
                    <span className="font-mono font-medium text-foreground">
                      {inventoryReceipt.code}
                    </span>{' '}
                    — nếu phiếu yêu cầu QC sẽ chuyển sang chờ kiểm tra chất
                    lượng (IQC), ngược lại chuyển thẳng sang chờ nhập kho. Chưa
                    cộng tồn kho ở bước này.
                  </>
                ) : confirmAction === 'post' ? (
                  <>
                    Xác nhận phiếu{' '}
                    <span className="font-mono font-medium text-foreground">
                      {inventoryReceipt.code}
                    </span>{' '}
                    sẽ cộng tồn kho theo các dòng{' '}
                    {isProductReceipt ? 'thành phẩm' : 'vật tư'} đã khai báo.
                    Sau khi xác nhận, phiếu không thể sửa được nữa (phiếu mua
                    chỉ điều chỉnh được số lượng nhập, kèm lý do).
                  </>
                ) : (
                  <>
                    Bạn chắc chắn muốn hủy phiếu{' '}
                    <span className="font-mono font-medium text-foreground">
                      {inventoryReceipt.code}
                    </span>
                    ? Phiếu chưa cộng tồn kho nên không ảnh hưởng tồn. Các phiếu
                    IQC của phiếu này (nếu có) cũng sẽ bị hủy.
                  </>
                )}
              </DialogDescription>
            </DialogHeader>

            {confirmAction === 'post' && !isProductReceipt && (
              <PermissionGate permission="purchasing:approve">
                <ClosePurchaseOrdersField
                  inventoryReceipt={inventoryReceipt}
                  closingOrderIds={closingOrderIds}
                  onClosingOrderIdsChange={setClosingOrderIds}
                  reason={closeReason}
                  onReasonChange={setCloseReason}
                />
              </PermissionGate>
            )}

            {activeMutation.error && (
              <p className="text-sm text-destructive">
                {activeMutation.error.message}
              </p>
            )}

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => closeConfirm(false)}
                disabled={activeMutation.isPending}
              >
                Đóng
              </Button>
              <Button
                variant={confirmAction === 'cancel' ? 'destructive' : 'default'}
                onClick={() => {
                  if (confirmAction === 'confirm') {
                    confirmMutation.mutate();
                  } else if (confirmAction === 'post') {
                    postMutation.mutate();
                  } else {
                    cancelMutation.mutate();
                  }
                }}
                disabled={
                  activeMutation.isPending ||
                  (confirmAction === 'post' &&
                    closingOrderIds.length > 0 &&
                    closeReason.trim() === '')
                }
              >
                {activeMutation.isPending ? 'Đang xử lý…' : 'Xác nhận'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
