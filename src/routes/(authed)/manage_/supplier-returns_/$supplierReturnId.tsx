import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { itemQueryOptions } from '@/features/products/api';
import { supplierReturnQueryOptions } from '@/features/supplier-returns/api/options';
import { SupplierReturnDetailPage } from '@/features/supplier-returns/pages/SupplierReturnDetailPage';
import { supplierQueryOptions } from '@/features/suppliers/api';

// Unlike other detail routes' single `query()` read-through, the two enrichment queries here
// (NCC/vật tư) can only be keyed once the phiếu trả itself is known — the list-derived
// `supplier`/`item` refs on the detail response only carry {id, code, name}, not the full
// entity the mockup needs (address/representatives, image). So the primary query is awaited
// first, then the two dependents run together.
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
      // `item` null khi trả node COMPONENT nhận về từ OS-IN (không phải một item) — không có gì để
      // prefetch, SupplierReturnItemInfoSection tự fallback về itemCode/itemName snapshot.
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
