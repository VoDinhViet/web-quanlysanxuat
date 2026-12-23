import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { inventoryIssuesQueryOptions } from '@/features/inventory-issues/api/options';
import { InventoryIssuesPage } from '@/features/inventory-issues/pages/InventoryIssuesPage';
import { inventoryIssuesSearchSchema } from '@/features/inventory-issues/schemas/inventory-issues-search.schema';
import { InventoryIssueType } from '@/lib/types/inventory-issue.type';

export const Route = createFileRoute('/(authed)/manage_/inventory-issues/')({
  validateSearch: inventoryIssuesSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...inventoryIssuesQueryOptions({
        ...inventoryIssuesSearchSchema.parse(location.search),
        excludeIssueType: InventoryIssueType.SALES,
      }),
      staleTime: 'static',
    }),
  component: InventoryIssuesPage,
  pendingComponent: PagePending,
});
