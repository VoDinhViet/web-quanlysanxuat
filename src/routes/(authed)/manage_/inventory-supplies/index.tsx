import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { supplyInventoryQueryOptions } from '@/features/inventory-supplies/api/options';
import { InventorySuppliesPage } from '@/features/inventory-supplies/pages/InventorySuppliesPage';
import { inventorySuppliesSearchSchema } from '@/features/inventory-supplies/schemas/inventory-supplies-search.schema';
import { itemCategoryOptionsQueryOptions } from '@/features/item-categories/api';
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';

export const Route = createFileRoute('/(authed)/manage_/inventory-supplies/')({
  validateSearch: inventorySuppliesSearchSchema,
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
  pendingComponent: PagePending,
});
