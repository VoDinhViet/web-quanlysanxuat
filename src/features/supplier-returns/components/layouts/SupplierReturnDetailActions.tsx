import { revalidateLogic } from '@tanstack/react-form';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { EvidenceUploadField } from '@/components/shared/composites/EvidenceUploadField';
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
import { exportSupplierReturnPdf } from '@/features/supplier-returns/api/server-functions/export-supplier-return-pdf.api';
import { usePostSupplierReturn } from '@/features/supplier-returns/hooks/use-post-supplier-return';
import { postSupplierReturnSchema } from '@/features/supplier-returns/schemas/post-supplier-return.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { FileFieldValue } from '@/lib/file-field.schema';
import { UploadType } from '@/lib/types/file.type';
import type { SupplierReturnDetail } from '@/lib/types/supplier-return.type';
import { InventoryDocumentStatus } from '@/lib/types/supplier-return.type';
import { hasPendingUploads } from '@/lib/upload-file';

type SupplierReturnDetailActionsProps = {
  supplierReturn: SupplierReturnDetail;
};

// Header-level actions, same idiom as PurchaseOrderDetailActions.tsx — lives in
// SupplierReturnDetailHeader's action slot rather than a separate sticky footer. "Xác nhận
// xuất" is real (POST /supplier-returns/:id/post — see docs/workflows/supplier-return.md), dialog
// now carries an optional ghi chú/đính kèm form (same idiom as JobOperationReportForm.tsx, just
// without the SL fields). Phiếu trả NCC không có chức năng hủy/chỉnh sửa để bảo toàn tính toàn vẹn tồn kho và IQC.
export function SupplierReturnDetailActions({
  supplierReturn,
}: SupplierReturnDetailActionsProps) {
  const exportSupplierReturnPdfFn = useServerFn(exportSupplierReturnPdf);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const postMutation = usePostSupplierReturn({
    supplierReturnId: supplierReturn.id,
    onSuccess: () => setConfirmOpen(false),
  });

  const form = useAppForm({
    defaultValues: { note: '', files: [] as FileFieldValue[] },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: postSupplierReturnSchema },
    onSubmit: ({ value }) =>
      postMutation.mutateAsync(value).catch(() => undefined),
  });

  const isDraft = supplierReturn.status === InventoryDocumentStatus.DRAFT;

  const isBusy = postMutation.isPending || isUploading;

  const closeConfirm = (open: boolean) => {
    // Closing mid-upload would drop the file into a form that was already reset.
    if (!open && hasPendingUploads()) return;
    setConfirmOpen(open);
    if (!open) {
      postMutation.reset();
      form.reset();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      {isDraft && (
        <PermissionGate permission="inventory:update">
          <Button type="button" onClick={() => setConfirmOpen(true)}>
            Xác nhận xuất
          </Button>
        </PermissionGate>
      )}

      <PdfExportActions
        fetchPdf={() =>
          exportSupplierReturnPdfFn({
            data: { supplierReturnId: supplierReturn.id },
          })
        }
        permission="inventory:read"
        documentName="phiếu xuất trả nhà cung cấp"
      />

      <Dialog open={confirmOpen} onOpenChange={closeConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xuất trả NCC</DialogTitle>
            <DialogDescription>
              Xác nhận phiếu{' '}
              <span className="font-mono font-medium text-foreground">
                {supplierReturn.code}
              </span>{' '}
              sẽ trừ tồn kho (nếu phiếu nhập kho liên quan đã nhập kho) và tự
              động hoàn tất phiếu IQC liên kết. Sau khi xác nhận, phiếu không
              thể sửa được nữa.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              event.stopPropagation();
              if (form.state.isSubmitting || isUploading) return;
              void form.handleSubmit();
            }}
            noValidate
            className="space-y-4"
          >
            <form.AppField name="note">
              {(field) => (
                <field.TextareaField
                  label="Ghi chú xuất trả (nếu có)"
                  placeholder="Nhập ghi chú (nếu có)"
                  maxLength={500}
                  disabled={postMutation.isPending}
                />
              )}
            </form.AppField>

            <form.AppField name="files">
              {(field) => (
                <EvidenceUploadField
                  value={field.state.value}
                  onChange={field.handleChange}
                  uploadType={UploadType.SUPPLIER_RETURN_EVIDENCE}
                  disabled={postMutation.isPending}
                  onUploadingChange={setIsUploading}
                />
              )}
            </form.AppField>

            {postMutation.error && (
              <p className="text-sm text-destructive">
                {postMutation.error.message}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => closeConfirm(false)}
                disabled={isBusy}
              >
                Đóng
              </Button>
              <Button type="submit" disabled={isBusy}>
                {postMutation.isPending ? 'Đang xử lý…' : 'Xác nhận'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
