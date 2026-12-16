import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { itemQueryOptions } from '@/features/products/api/options';
import { ProductDetailPage } from '@/features/products/pages/ProductDetailPage';
import { productDetailSearchSchema } from '@/features/products/schemas/product-detail-search.schema';
import { unitOptionsQueryOptions } from '@/features/units/api';

export const Route = createFileRoute('/(authed)/manage_/products_/$productId')({
  validateSearch: productDetailSearchSchema,
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.productId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.query({
        ...itemQueryOptions(params.productId),
        staleTime: 'static',
      }),
      // Cũng dùng cho picker "ĐVT" của node COMPONENT (Thêm cấu trúc con).
      context.queryClient.query({
        ...unitOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: ProductDetailPage,
  pendingComponent: LayoutPagePending,
});
