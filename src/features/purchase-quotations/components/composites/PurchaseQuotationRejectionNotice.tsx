import { format, parseISO } from 'date-fns';
import { TriangleAlert } from 'lucide-react';

import { vnZone } from '@/lib/time';
import type { PurchaseQuotationDetail } from '@/lib/types/purchase-quotation.type';
import { PurchaseQuotationStatus } from '@/lib/types/purchase-quotation.type';

type PurchaseQuotationRejectionNoticeProps = {
  purchaseQuotation: PurchaseQuotationDetail;
};

// Mirrors PurchaseRequestRejectionNotice.tsx. A REJECTED quotation that was edited goes back to
// DRAFT and keeps its reason until the next send clears it, so DRAFT shows the notice too.
export function PurchaseQuotationRejectionNotice({
  purchaseQuotation,
}: PurchaseQuotationRejectionNoticeProps) {
  if (
    (purchaseQuotation.status !== PurchaseQuotationStatus.REJECTED &&
      purchaseQuotation.status !== PurchaseQuotationStatus.CANCELLED &&
      purchaseQuotation.status !== PurchaseQuotationStatus.DRAFT) ||
    !purchaseQuotation.cancellationReason
  ) {
    return null;
  }

  return (
    <div className="flex gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:p-5">
      <TriangleAlert className="mt-0.5 size-5 shrink-0 text-destructive" />
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-medium text-destructive">
          {purchaseQuotation.status === PurchaseQuotationStatus.CANCELLED
            ? 'Báo giá đã bị huỷ'
            : purchaseQuotation.status === PurchaseQuotationStatus.DRAFT
              ? 'Lần gửi duyệt trước không được duyệt'
              : 'Báo giá không được duyệt'}
        </p>
        <p className="text-sm text-foreground">
          {purchaseQuotation.cancellationReason}
        </p>
        {purchaseQuotation.cancellerBy && purchaseQuotation.cancelledAt ? (
          <p className="text-xs text-muted-foreground">
            {purchaseQuotation.cancellerBy.fullName} ·{' '}
            {format(
              parseISO(purchaseQuotation.cancelledAt, { in: vnZone }),
              'dd/MM/yyyy HH:mm',
            )}
          </p>
        ) : null}
      </div>
    </div>
  );
}
