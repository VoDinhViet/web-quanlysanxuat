import { History } from 'lucide-react';

import { TimelineCard } from '@/components/shared/composites/TimelineCard';
import { buildPaymentRequestTimeline } from '@/features/payment-requests/constants/payment-request-timeline';
import type { PaymentRequestDetail } from '@/lib/types/payment-request.type';

type PaymentRequestStatusHistoryCardProps = {
  paymentRequest: PaymentRequestDetail;
};

export function PaymentRequestStatusHistoryCard({
  paymentRequest,
}: PaymentRequestStatusHistoryCardProps) {
  return (
    <TimelineCard
      icon={History}
      title="Lịch sử trạng thái"
      steps={buildPaymentRequestTimeline(paymentRequest)}
      variant="dot"
    />
  );
}
