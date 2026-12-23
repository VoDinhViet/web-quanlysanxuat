import { createFileRoute, notFound } from '@tanstack/react-router';
import { z } from 'zod';

import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { departmentOptionsQueryOptions } from '@/features/departments/api';
import { iqcQueryOptions } from '@/features/iqc/api/options';
import { IqcDetailPage } from '@/features/iqc/pages/IqcDetailPage';

export const Route = createFileRoute('/(authed)/manage_/iqc_/$iqcId')({
  beforeLoad: ({ params }) => {
    if (!z.uuid().safeParse(params.iqcId).success) throw notFound();
  },
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.query({
        ...iqcQueryOptions(params.iqcId),
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...departmentOptionsQueryOptions(),
        staleTime: 'static',
      }),
    ]),
  component: IqcDetailPage,
  pendingComponent: LayoutPagePending,
});
