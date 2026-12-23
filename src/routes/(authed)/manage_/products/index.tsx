import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { businessPartnerOptionsQueryOptions } from '@/features/business-partners/api';
import { itemsQueryOptions } from '@/features/products/api/options';
import { ProductsPage } from '@/features/products/pages/ProductsPage';
import { productsSearchSchema } from '@/features/products/schemas/products-search.schema';

export const Route = createFileRoute('/(authed)/manage_/products/')({
  validateSearch: productsSearchSchema,
  loader: ({ context, location }) =>
    Promise.all([
      context.queryClient.query({
        ...itemsQueryOptions(productsSearchSchema.parse(location.search)),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...businessPartnerOptionsQueryOptions(''),
        staleTime: 'static',
      }),
    ]),
  component: ProductsPage,
  pendingComponent: PagePending,
});
