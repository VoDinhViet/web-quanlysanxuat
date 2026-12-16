import { Link } from '@tanstack/react-router';
import { format, parseISO } from 'date-fns';
import { History } from 'lucide-react';
import type { ReactNode } from 'react';

import { vnZone } from '@/lib/time';
import type { InventoryRequisitionDetail } from '@/lib/types/inventory-requisition.type';

type InventoryRequisitionInfoCardProps = {
  detail: InventoryRequisitionDetail;
};

// Nhật ký các mốc thời gian thật (gửi/duyệt/từ chối/xuất) — không dựng timeline node-graph giả
// nhiều bước, vì lifecycle có nhánh gửi-lại (REJECTED → gửi lại → PENDING_APPROVAL) làm mốc cũ
// (sentAt/rejectedAt) dễ trở nên không đại diện cho "bước hiện tại" nếu suy diễn từ chúng — cùng
// lý do InventoryReceiptInfoCard.tsx chọn hiện timestamp thật thay vì dựng timeline.
export function InventoryRequisitionInfoCard({
  detail,
}: InventoryRequisitionInfoCardProps) {
  return (
    <section className="overflow-hidden rounded-lg bg-card shadow-card">
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3.5 font-heading text-base font-medium tracking-tight text-foreground sm:px-5">
        <History className="size-4 text-muted-foreground" />
        Nhật ký phiếu
      </div>

      <div className="flex flex-col gap-3 px-4 py-3.5 sm:px-5">
        <InfoRow
          label="Tạo lúc"
          value={`${format(parseISO(detail.createdAt, { in: vnZone }), 'dd/MM/yyyy HH:mm')}${detail.creatorBy ? ` · ${detail.creatorBy.fullName}` : ''}`}
        />

        {detail.sentAt && (
          <InfoRow
            label="Gửi duyệt lúc"
            value={`${format(parseISO(detail.sentAt, { in: vnZone }), 'dd/MM/yyyy HH:mm')}${detail.senderBy ? ` · ${detail.senderBy.fullName}` : ''}`}
          />
        )}

        {detail.approvedAt && (
          <InfoRow
            label="Duyệt lúc"
            value={`${format(parseISO(detail.approvedAt, { in: vnZone }), 'dd/MM/yyyy HH:mm')}${detail.approverBy ? ` · ${detail.approverBy.fullName}` : ''}`}
          />
        )}

        {detail.rejectedAt && (
          <>
            <InfoRow
              label="Từ chối lúc"
              value={`${format(parseISO(detail.rejectedAt, { in: vnZone }), 'dd/MM/yyyy HH:mm')}${detail.rejecterBy ? ` · ${detail.rejecterBy.fullName}` : ''}`}
            />
            {detail.rejectionReason && (
              <InfoRow label="Lý do từ chối" value={detail.rejectionReason} />
            )}
          </>
        )}

        {detail.issuedAt && (
          <InfoRow
            label="Xuất kho lúc"
            value={`${format(parseISO(detail.issuedAt, { in: vnZone }), 'dd/MM/yyyy HH:mm')}${detail.issuerBy ? ` · ${detail.issuerBy.fullName}` : ''}`}
          />
        )}

        {detail.inventoryIssue && (
          <InfoRow
            label="Phiếu xuất kho"
            value={
              <Link
                to="/manage/inventory-issues/$issueId"
                params={{ issueId: detail.inventoryIssue.id }}
                className="font-mono font-medium text-primary hover:underline"
              >
                {detail.inventoryIssue.code}
              </Link>
            }
          />
        )}

        <InfoRow
          label="Cập nhật lần cuối"
          value={format(
            parseISO(detail.updatedAt, { in: vnZone }),
            'dd/MM/yyyy HH:mm',
          )}
        />
      </div>
    </section>
  );
}

type InfoRowProps = {
  label: string;
  value: ReactNode;
};

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}
