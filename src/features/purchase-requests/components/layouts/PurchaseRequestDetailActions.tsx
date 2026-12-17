import { useServerFn } from '@tanstack/react-start';
import { Archive, ArchiveRestore, Loader2, Save, Trash2 } from 'lucide-react';
import { PdfExportActions } from '@/components/shared/composites/PdfExportActions';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button } from '@/components/ui/button';
import { exportPurchaseRequestPdf } from '@/features/purchase-requests/api/server-functions/export-purchase-request-pdf.api';
import { ArchivePurchaseRequestDialog } from '@/features/purchase-requests/components/composites/ArchivePurchaseRequestDialog';
import { DeletePurchaseRequestDialog } from '@/features/purchase-requests/components/composites/DeletePurchaseRequestDialog';
import { UnarchivePurchaseRequestDialog } from '@/features/purchase-requests/components/composites/UnarchivePurchaseRequestDialog';
import { PurchaseRequestApprovalActions } from '@/features/purchase-requests/components/layouts/PurchaseRequestApprovalActions';
import type { UsePurchaseRequestNoteResult } from '@/features/purchase-requests/hooks/use-purchase-request-note';
import type { PurchaseRequestDetail } from '@/lib/types/purchase-request.type';
import { PurchaseRequestStatus } from '@/lib/types/purchase-request.type';

type PurchaseRequestDetailActionsProps = {
  purchaseRequest: PurchaseRequestDetail;
  noteDraft: UsePurchaseRequestNoteResult;
};

// Gửi duyệt/Duyệt/Từ chối are real now — PurchaseRequestApprovalActions switches on
// purchaseRequest.status + permission. Lưu nháp/Sửa were dropped (backend has no header PATCH to power
// either — no draft-save route, no edit screen).
export function PurchaseRequestDetailActions({
  purchaseRequest,
  noteDraft,
}: PurchaseRequestDetailActionsProps) {
  const exportPurchaseRequestPdfFn = useServerFn(exportPurchaseRequestPdf);
  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <PurchaseRequestApprovalActions purchaseRequest={purchaseRequest} />
      {!purchaseRequest.archivedAt &&
        (purchaseRequest.status === PurchaseRequestStatus.DRAFT ||
          purchaseRequest.status === PurchaseRequestStatus.REJECTED) && (
          <PermissionGate permission="purchase-requests:delete">
            <DeletePurchaseRequestDialog
              purchaseRequest={purchaseRequest}
              trigger={
                <Button
                  type="button"
                  variant="outline"
                  className="border-destructive/40 text-destructive"
                >
                  <Trash2 className="size-4" />
                  Xóa đề xuất
                </Button>
              }
            />
          </PermissionGate>
        )}
      {purchaseRequest.archivedAt && (
        <PermissionGate permission="purchase-requests:approve">
          <UnarchivePurchaseRequestDialog
            purchaseRequest={purchaseRequest}
            trigger={
              <Button type="button" variant="outline">
                <ArchiveRestore className="size-4" />
                Bỏ lưu trữ
              </Button>
            }
          />
        </PermissionGate>
      )}
      {purchaseRequest.canArchive && (
        <PermissionGate permission="purchase-requests:approve">
          <ArchivePurchaseRequestDialog
            purchaseRequest={purchaseRequest}
            isApproved={
              purchaseRequest.status === PurchaseRequestStatus.APPROVED
            }
            trigger={
              <Button type="button" variant="outline">
                <Archive className="size-4" />
                Lưu trữ
              </Button>
            }
          />
        </PermissionGate>
      )}
      {noteDraft.editable && (
        <Button
          type="button"
          disabled={!noteDraft.isDirty || noteDraft.isPending}
          onClick={noteDraft.save}
        >
          {noteDraft.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          Lưu
        </Button>
      )}
      <PdfExportActions
        fetchPdf={() =>
          exportPurchaseRequestPdfFn({
            data: { purchaseRequestId: purchaseRequest.id },
          })
        }
        permission="purchase-requests:read"
        documentName="phiếu đề xuất mua hàng"
        formCode="BM 07-01"
      />
    </div>
  );
}
