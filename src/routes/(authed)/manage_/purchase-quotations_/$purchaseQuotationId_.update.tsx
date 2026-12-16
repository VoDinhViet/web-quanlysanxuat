import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import {
  purchaseQuotationComparisonQueryOptions,
  purchaseQuotationQueryOptions,
} from '@/features/purchase-quotations/api/options';
import { UpdateQuotationPage } from '@/features/purchase-quotations/pages/UpdateQuotationPage';
import { PurchaseQuotationStatus } from '@/lib/types/purchase-quotation.type';

export const Route = createFileRoute(
  '/(authed)/manage_/purchase-quotations_/$purchaseQuotationId_/update',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.purchaseQuotationId).success)
      throw notFound();
  },
  loader: async ({ context, params }) => {
    const [quotation] = await Promise.all([
      context.queryClient.query({
        ...purchaseQuotationQueryOptions(params.purchaseQuotationId),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...purchaseQuotationComparisonQueryOptions(params.purchaseQuotationId),
        staleTime: 'static',
      }),
    ]);

    const isEditable =
      quotation.status === PurchaseQuotationStatus.DRAFT ||
      quotation.status === PurchaseQuotationStatus.REJECTED;
    if (!isEditable) {
      throw redirect({
        to: '/manage/purchase-quotations/$purchaseQuotationId',
        params: { purchaseQuotationId: params.purchaseQuotationId },
      });
    }
  },
  component: UpdateQuotationPage,
  pendingComponent: LayoutPagePending,
});
