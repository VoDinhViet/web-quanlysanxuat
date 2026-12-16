import { Route } from '@solar-icons/react';

import { TimelineCard } from '@/components/shared/composites/TimelineCard';
import { buildQuotationTimeline } from '@/features/purchase-quotations/constants/purchase-quotation-timeline';
import type { PurchaseQuotationDetail } from '@/lib/types/purchase-quotation.type';

type PurchaseQuotationDetailTimelineCardProps = {
  purchaseQuotation: PurchaseQuotationDetail;
};

// Every node/timestamp comes straight off `purchaseQuotation` via buildQuotationTimeline, no invented
// data.
export function PurchaseQuotationDetailTimelineCard({
  purchaseQuotation,
}: PurchaseQuotationDetailTimelineCardProps) {
  return (
    <TimelineCard
      icon={Route}
      title="Quy trình duyệt"
      steps={buildQuotationTimeline(purchaseQuotation)}
    />
  );
}
