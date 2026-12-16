import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { supplyInventoryQueryOptions } from '@/features/inventory-supplies/api/options';
import { InventorySuppliesPage } from '@/features/inventory-supplies/pages/InventorySuppliesPage';
import { inventorySuppliesSearchSchema } from '@/features/inventory-supplies/schemas/inventory-supplies-search.schema';
import { itemCategoryOptionsQueryOptions } from '@/features/item-categories/api';
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';

export const Route = createFileRoute('/(authed)/manage_/inventory-supplies/')({
  validateSearch: inventorySuppliesSearchSchema,
  // No loaderDeps: filter/pagination navigation must not create a new route
  // match (that would re-trigger the loader and blank the outlet). The list is
  // read client-side via useQuery. `location.search` is router-validated at
  // runtime — re-parsing it is the type-safe way to recover the real shape
  // without an `as` cast.
  loader: ({ context, location }) =>
    Promise.all([
      context.queryClient.query({
        ...supplyInventoryQueryOptions(
          inventorySuppliesSearchSchema.parse(location.search),
        ),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...itemCategoryOptionsQueryOptions(),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...supplierOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: InventorySuppliesPage,
  // The parent route.tsx already renders the real PageTitleBar and never
  // pends, so this only needs to blank the content area — not
  // LayoutPagePending's full-page header placeholder, which would stack
  // under the real one.
  pendingComponent: PagePending,
});
