import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import {
  productionExecutionJobOperationsQueryOptions,
  productionExecutionJobQueryOptions,
} from '@/features/production-execution/api';
import { ProductionExecutionJobPage } from '@/features/production-execution/pages/ProductionExecutionJobPage';
import { productionExecutionJobSearchSchema } from '@/features/production-execution/schemas/production-execution-job-search.schema';

export const Route = createFileRoute(
  '/(authed)/manage_/production-execution_/$productionJobId',
)({
  validateSearch: productionExecutionJobSearchSchema,
  loaderDeps: ({ search }) => ({ operationId: search.operationId }),
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.productionJobId).success) throw notFound();
  },
  loader: ({ context, params, deps }) =>
    deps.operationId
      ? Promise.all([
          context.queryClient.query({
            ...productionExecutionJobQueryOptions(
              params.productionJobId,
              deps.operationId,
            ),
            staleTime: 'static',
          }),
          context.queryClient.query({
            ...productionExecutionJobOperationsQueryOptions(
              params.productionJobId,
              deps.operationId,
            ),
            staleTime: 'static',
          }),
        ])
      : undefined,
  component: ProductionExecutionJobPage,
  pendingComponent: LayoutPagePending,
});
