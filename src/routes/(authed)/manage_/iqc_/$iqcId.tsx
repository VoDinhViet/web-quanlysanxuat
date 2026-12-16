import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { departmentOptionsQueryOptions } from '@/features/departments/api';
import { iqcQueryOptions } from '@/features/iqc/api/options';
import { IqcDetailPage } from '@/features/iqc/pages/IqcDetailPage';
import { itemQueryOptions } from '@/features/products/api';

// Unlike a single `query()` read-through, the item enrichment query here (vật tư — for
// IqcSupplyStrip's ảnh) can only be keyed once the IQC itself is known, so it runs after —
// same two-step shape as supplier-returns_/$supplierReturnId.tsx. departmentOptionsQueryOptions
// (for IqcGeneralInfoCard's Bộ phận QC select) doesn't depend on the IQC, so it runs alongside
// the primary query instead of waiting on it.
export const Route = createFileRoute('/(authed)/manage_/iqc_/$iqcId')({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.iqcId).success) throw notFound();
  },
  loader: async ({ context, params }) => {
    const [iqc] = await Promise.all([
      context.queryClient.query({
        ...iqcQueryOptions(params.iqcId),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...departmentOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]);

    // `item` null khi lô kiểm là node COMPONENT nhận về từ OS-IN (không phải một item) — không có gì
    // để prefetch, IqcSupplyStrip tự fallback về itemCode/itemName snapshot.
    if (iqc.item) {
      await context.queryClient.query({
        ...itemQueryOptions(iqc.item.id),
        staleTime: 'static',
      });
    }
  },
  component: IqcDetailPage,
  pendingComponent: LayoutPagePending,
});
