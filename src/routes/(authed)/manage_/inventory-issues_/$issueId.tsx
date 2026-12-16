import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { inventoryIssueQueryOptions } from '@/features/inventory-issues/api/options';
import { InventoryIssueDetailPage } from '@/features/inventory-issues/pages/InventoryIssueDetailPage';

export const Route = createFileRoute(
  '/(authed)/manage_/inventory-issues_/$issueId',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.issueId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    context.queryClient.query({
      ...inventoryIssueQueryOptions(params.issueId),
      staleTime: 'static',
    }),
  component: InventoryIssueDetailPage,
  pendingComponent: LayoutPagePending,
});
