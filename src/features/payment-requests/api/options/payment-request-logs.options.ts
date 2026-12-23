import { queryOptions } from '@tanstack/react-query';

import { getPaymentRequestLogs } from '@/features/payment-requests/api/server-functions/get-payment-request-logs.api';

export const paymentRequestLogsQueryOptions = (
  paymentRequestId: string,
  page: number,
  limit: number,
) =>
  queryOptions({
    queryKey: ['payment-requests', 'logs', paymentRequestId, page, limit],
    queryFn: () =>
      getPaymentRequestLogs({ data: { paymentRequestId, page, limit } }),
  });
