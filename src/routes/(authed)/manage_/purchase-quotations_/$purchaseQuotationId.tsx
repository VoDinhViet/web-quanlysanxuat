import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import {
  purchaseQuotationComparisonQueryOptions,
  purchaseQuotationQueryOptions,
} from '@/features/purchase-quotations/api/options';
import { PurchaseQuotationDetailPage } from '@/features/purchase-quotations/pages/PurchaseQuotationDetailPage';

// No `validateSearch` — the page has a single always-visible section (no `?tab=`) and its
// items table isn't paginated (a quotation's line count is small and comes back in one
// response), same as purchase-requests_/$purchaseRequestId.tsx.
export const Route = createFileRoute(
  '/(authed)/manage_/purchase-quotations_/$purchaseQuotationId',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.purchaseQuotationId).success)
      throw notFound();
  },
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.query({
        ...purchaseQuotationQueryOptions(params.purchaseQuotationId),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...purchaseQuotationComparisonQueryOptions(params.purchaseQuotationId),
        staleTime: 'static',
      }),
    ]);
  },
  component: PurchaseQuotationDetailPage,
  pendingComponent: LayoutPagePending,
});
