import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { CircleX } from 'lucide-react';
import { useState } from 'react';
import { PdfExportActions } from '@/components/shared/composites/PdfExportActions';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { invalidateOutsourcingReceiptQueries } from '@/features/outsourcing-receipts/api/invalidate-outsourcing-receipt-queries';
import { cancelOutsourcingReceipt } from '@/features/outsourcing-receipts/api/server-functions/cancel-outsourcing-receipt.api';
import { exportOutsourcingReceiptPdf } from '@/features/outsourcing-receipts/api/server-functions/export-outsourcing-receipt-pdf.api';
import type { OutsourcingReceiptDetail } from '@/lib/types/outsourcing-receipt.type';
import { InventoryDocumentStatus } from '@/lib/types/outsourcing-receipt.type';

type OutsourcingReceiptDetailActionsProps = {
  receipt: OutsourcingReceiptDetail;
};

type ConfirmAction = 'cancel' | null;

export function OutsourcingReceiptDetailActions({
  receipt,
}: OutsourcingReceiptDetailActionsProps) {
  const exportOutsourcingReceiptPdfFn = useServerFn(
    exportOutsourcingReceiptPdf,
  );
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const queryClient = useQueryClient();
  const cancelOutsourcingReceiptFn = useServerFn(cancelOutsourcingReceipt);

  const cancelMutation = useMutation({
    mutationFn: () =>
      cancelOutsourcingReceiptFn({
        data: { outsourcingReceiptId: receipt.id },
      }),
    onSuccess: async () => {
      await invalidateOutsourcingReceiptQueries(queryClient);
      setConfirmAction(null);
    },
  });

  const isCancelled = receipt.status === InventoryDocumentStatus.CANCELLED;

  const closeConfirm = (open: boolean) => {
    if (!open) {
      setConfirmAction(null);
      cancelMutation.reset();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      {!isCancelled && (
        <PermissionGate permission="outsourcing:update">
          <Button
            type="button"
            variant="outline"
            className="border-destructive/40 text-destructive"
            onClick={() => setConfirmAction('cancel')}
          >
            <CircleX className="size-4" />
            Hủy phiếu
          </Button>
        </PermissionGate>
      )}

      <PdfExportActions
        fetchPdf={() =>
          exportOutsourcingReceiptPdfFn({
            data: { outsourcingReceiptId: receipt.id },
          })
        }
        permission="outsourcing:read"
        documentName="phiếu nhập gia công ngoài"
      />

      {confirmAction && (
        <Dialog open onOpenChange={closeConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Hủy phiếu nhận gia công ngoài</DialogTitle>
              <DialogDescription>
                Bạn chắc chắn muốn hủy phiếu{' '}
                <span className="font-mono font-medium text-foreground">
                  {receipt.code}
                </span>
                ? Gia công ngoài không quản tồn theo kho nên thao tác này không
                ảnh hưởng số liệu tồn kho.{' '}
                {receipt.requiresIqc &&
                  'Nếu phiếu đã sinh IQC liên kết, thao tác này sẽ thất bại.'}
              </DialogDescription>
            </DialogHeader>

            {cancelMutation.error && (
              <p className="text-sm text-destructive">
                {cancelMutation.error.message}
              </p>
            )}

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => closeConfirm(false)}
                disabled={cancelMutation.isPending}
              >
                Đóng
              </Button>
              <Button
                variant="destructive"
                onClick={() => cancelMutation.mutate()}
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? 'Đang xử lý…' : 'Xác nhận'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
