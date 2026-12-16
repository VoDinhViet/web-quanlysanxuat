import { noop } from '@tanstack/react-query';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import {
  productionOrderLogsQueryOptions,
  productionOrderQueryOptions,
} from '@/features/production-orders/api/options';
import { ProductionOrderDetailPage } from '@/features/production-orders/pages/ProductionOrderDetailPage';

export const Route = createFileRoute(
  '/(authed)/manage_/production-orders_/$productionOrderId',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.productionOrderId).success) throw notFound();
  },
  loader: async ({ context, params }) => {
    await context.queryClient.query({
      ...productionOrderQueryOptions(params.productionOrderId),
      staleTime: 'static',
    });

    // Logs are a secondary section on this page — seed the cache without
    // blocking the route on it (ProductionOrderLogsCard reads it itself).
    void context.queryClient
      .query(productionOrderLogsQueryOptions(params.productionOrderId, 1))
      .catch(noop);
  },
  component: ProductionOrderDetailPage,
  pendingComponent: LayoutPagePending,
});
