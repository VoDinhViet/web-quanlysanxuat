import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { inventoryIssuesQueryOptions } from '@/features/inventory-issues/api/options';
import { ProductIssuesPage } from '@/features/inventory-issues/pages/ProductIssuesPage';
import { productIssuesSearchSchema } from '@/features/inventory-issues/schemas/product-issues-search.schema';
import { InventoryIssueType } from '@/lib/types/inventory-issue.type';

export const Route = createFileRoute(
  '/(authed)/manage_/finished-goods-issues/',
)({
  validateSearch: productIssuesSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...inventoryIssuesQueryOptions({
        ...productIssuesSearchSchema.parse(location.search),
        issueType: InventoryIssueType.SALES,
      }),
      staleTime: 'static',
    }),
  component: ProductIssuesPage,
  pendingComponent: PagePending,
});
