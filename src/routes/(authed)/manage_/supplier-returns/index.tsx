import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { supplierReturnsQueryOptions } from '@/features/supplier-returns/api/options';
import { SupplierReturnsPage } from '@/features/supplier-returns/pages/SupplierReturnsPage';
import { supplierReturnsSearchSchema } from '@/features/supplier-returns/schemas/supplier-returns-search.schema';
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';

export const Route = createFileRoute('/(authed)/manage_/supplier-returns/')({
  validateSearch: supplierReturnsSearchSchema,
  loader: ({ context, location }) =>
    Promise.all([
      context.queryClient.query({
        ...supplierReturnsQueryOptions(
          supplierReturnsSearchSchema.parse(location.search),
        ),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...supplierOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: SupplierReturnsPage,
  pendingComponent: PagePending,
});
