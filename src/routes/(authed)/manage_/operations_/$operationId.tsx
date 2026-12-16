import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { operationQueryOptions } from '@/features/operations/api/options';
import { OperationDetailPage } from '@/features/operations/pages/OperationDetailPage';

export const Route = createFileRoute(
  '/(authed)/manage_/operations_/$operationId',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.operationId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    context.queryClient.query({
      ...operationQueryOptions(params.operationId),
      staleTime: 'static',
    }),
  component: OperationDetailPage,
  pendingComponent: LayoutPagePending,
});
