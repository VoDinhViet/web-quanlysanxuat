import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { itemQueryOptions } from '@/features/products/api';
import { supplierReturnQueryOptions } from '@/features/supplier-returns/api/options';
import { SupplierReturnDetailPage } from '@/features/supplier-returns/pages/SupplierReturnDetailPage';
import { supplierQueryOptions } from '@/features/suppliers/api';

export const Route = createFileRoute(
  '/(authed)/manage_/supplier-returns_/$supplierReturnId',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.supplierReturnId).success) throw notFound();
  },
  loader: async ({ context, params }) => {
    const detail = await context.queryClient.query({
      ...supplierReturnQueryOptions(params.supplierReturnId),
      staleTime: 'static',
    });

    await Promise.all([
      context.queryClient.query({
        ...supplierQueryOptions(detail.supplier.id),
        staleTime: 'static',
      }),
      detail.item
        ? context.queryClient.query({
            ...itemQueryOptions(detail.item.id),
            staleTime: 'static',
          })
        : Promise.resolve(),
    ]);
  },
  component: SupplierReturnDetailPage,
  pendingComponent: LayoutPagePending,
});
