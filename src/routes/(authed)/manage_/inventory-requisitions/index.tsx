import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { inventoryRequisitionsQueryOptions } from '@/features/inventory-requisitions/api/options';
import { InventoryRequisitionsPage } from '@/features/inventory-requisitions/pages/InventoryRequisitionsPage';
import { inventoryRequisitionsSearchSchema } from '@/features/inventory-requisitions/schemas/inventory-requisitions-search.schema';

export const Route = createFileRoute(
  '/(authed)/manage_/inventory-requisitions/',
)({
  validateSearch: inventoryRequisitionsSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...inventoryRequisitionsQueryOptions(
        inventoryRequisitionsSearchSchema.parse(location.search),
      ),
      staleTime: 'static',
    }),
  component: InventoryRequisitionsPage,
  pendingComponent: PagePending,
});
