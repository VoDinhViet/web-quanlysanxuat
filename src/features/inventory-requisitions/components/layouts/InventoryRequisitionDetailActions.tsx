import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import {
  ArrowRight,
  CircleCheck,
  CircleX,
  PackageSearch,
  Send,
  Trash2,
} from 'lucide-react';
import { PdfExportActions } from '@/components/shared/composites/PdfExportActions';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button, LinkButton } from '@/components/ui/button';
import { exportInventoryRequisitionPdf } from '@/features/inventory-requisitions/api/server-functions/export-inventory-requisition-pdf.api';
import { ApproveRequisitionDialog } from '@/features/inventory-requisitions/components/composites/ApproveRequisitionDialog';
import { DeleteRequisitionDialog } from '@/features/inventory-requisitions/components/composites/DeleteRequisitionDialog';
import { RejectRequisitionDialog } from '@/features/inventory-requisitions/components/composites/RejectRequisitionDialog';
import { SendRequisitionDialog } from '@/features/inventory-requisitions/components/composites/SendRequisitionDialog';
import type { InventoryRequisitionDetail } from '@/lib/types/inventory-requisition.type';
import { InventoryRequisitionStatus } from '@/lib/types/inventory-requisition.type';

type InventoryRequisitionDetailActionsProps = {
  detail: InventoryRequisitionDetail;
};

// Thao tác chuẩn theo luồng phê duyệt:
// - DRAFT: Xoá phiếu (xác nhận) / Gửi duyệt
// - REJECTED: Gửi duyệt lại (gửi thẳng, không bắt sửa dòng trước); không xoá, không huỷ
// - PENDING_APPROVAL: Từ chối / Duyệt (người duyệt)
// - APPROVED: Xem phiếu xuất kho (nếu đã có PXK tự sinh)
// - In phiếu
export function InventoryRequisitionDetailActions({
  detail,
}: InventoryRequisitionDetailActionsProps) {
  const exportInventoryRequisitionPdfFn = useServerFn(
    exportInventoryRequisitionPdf,
  );
  const navigate = useNavigate();
  const isDraft = detail.status === InventoryRequisitionStatus.DRAFT;
  const isRejected = detail.status === InventoryRequisitionStatus.REJECTED;
  const isPendingApproval =
    detail.status === InventoryRequisitionStatus.PENDING_APPROVAL;
  const isApproved = detail.status === InventoryRequisitionStatus.APPROVED;

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      {(isDraft || isRejected) && (
        <>
          {isDraft && (
            <PermissionGate permission="inventory-requisitions:delete">
              <DeleteRequisitionDialog
                requisition={detail}
                onDeleted={() => {
                  void navigate({
                    to: '/manage/inventory-requisitions',
                    search: { page: 1, limit: 10 },
                  });
                }}
                trigger={
                  <Button
                    type="button"
                    variant="outline"
                    className="border-destructive/40 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-4" />
                    Xoá phiếu
                  </Button>
                }
              />
            </PermissionGate>
          )}

          <PermissionGate permission="inventory-requisitions:update">
            <SendRequisitionDialog
              detail={detail}
              trigger={
                <Button type="button">
                  <Send className="size-4" />
                  {isRejected ? 'Gửi duyệt lại' : 'Gửi duyệt'}
                </Button>
              }
            />
          </PermissionGate>
        </>
      )}

      {isPendingApproval && (
        <PermissionGate permission="inventory-requisitions:approve">
          <RejectRequisitionDialog
            detail={detail}
            trigger={
              <Button
                type="button"
                variant="outline"
                className="border-destructive/40 text-destructive"
              >
                <CircleX className="size-4" />
                Từ chối
              </Button>
            }
          />
          <ApproveRequisitionDialog
            detail={detail}
            trigger={
              <Button type="button">
                <CircleCheck className="size-4" />
                Duyệt
              </Button>
            }
          />
        </PermissionGate>
      )}

      {isApproved && detail.inventoryIssue && (
        <LinkButton
          type="button"
          variant="outline"
          to="/manage/inventory-issues/$issueId"
          params={{ issueId: detail.inventoryIssue.id }}
          className="group/link border-primary/30 text-primary hover:border-border hover:bg-muted hover:text-primary"
        >
          <PackageSearch className="size-4" />
          Phiếu xuất kho
          <ArrowRight className="size-4 transition-transform group-hover/link:translate-x-0.5" />
        </LinkButton>
      )}

      <PdfExportActions
        fetchPdf={() =>
          exportInventoryRequisitionPdfFn({
            data: { requisitionId: detail.id },
          })
        }
        permission="inventory-requisitions:read"
        documentName="phiếu lãnh vật tư"
        formCode="BM 09-03"
      />
    </div>
  );
}
