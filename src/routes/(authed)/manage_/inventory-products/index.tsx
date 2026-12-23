import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { inventoryProductsQueryOptions } from '@/features/inventory-products/api/options';
import { InventoryProductsPage } from '@/features/inventory-products/pages/InventoryProductsPage';
import { inventoryProductsSearchSchema } from '@/features/inventory-products/schemas/inventory-products-search.schema';

export const Route = createFileRoute('/(authed)/manage_/inventory-products/')({
  validateSearch: inventoryProductsSearchSchema,
  loader: ({ context, location }) =>
    context.queryClient.query({
      ...inventoryProductsQueryOptions(
        inventoryProductsSearchSchema.parse(location.search),
      ),
      staleTime: 'static',
    }),
  component: InventoryProductsPage,
  pendingComponent: PagePending,
});
