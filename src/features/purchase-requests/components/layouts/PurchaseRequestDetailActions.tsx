import { useServerFn } from '@tanstack/react-start';
import { Loader2, Save, Trash2 } from 'lucide-react';
import { PdfExportActions } from '@/components/shared/composites/PdfExportActions';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button } from '@/components/ui/button';
import { exportPurchaseRequestPdf } from '@/features/purchase-requests/api/server-functions/export-purchase-request-pdf.api';
import { DeletePurchaseRequestDialog } from '@/features/purchase-requests/components/composites/DeletePurchaseRequestDialog';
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
      {(purchaseRequest.status === PurchaseRequestStatus.DRAFT ||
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
