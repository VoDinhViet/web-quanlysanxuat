import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { supplierReturnQueryOptions } from '@/features/supplier-returns/api/options';
import { SupplierReturnDetailPage } from '@/features/supplier-returns/pages/SupplierReturnDetailPage';

export const Route = createFileRoute(
  '/(authed)/manage_/supplier-returns_/$supplierReturnId',
)({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.supplierReturnId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    context.queryClient.query({
      ...supplierReturnQueryOptions(params.supplierReturnId),
      staleTime: 'static',
    }),
  component: SupplierReturnDetailPage,
  pendingComponent: LayoutPagePending,
});
