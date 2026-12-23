import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { outsourcingReceiptsQueryOptions } from '@/features/outsourcing-receipts/api/options';
import { OutsourcingReceiptsPage } from '@/features/outsourcing-receipts/pages/OutsourcingReceiptsPage';
import { outsourcingReceiptsSearchSchema } from '@/features/outsourcing-receipts/schemas/outsourcing-receipts-search.schema';
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';

export const Route = createFileRoute('/(authed)/manage_/outsourcing-receipts/')(
  {
    validateSearch: outsourcingReceiptsSearchSchema,
    loader: ({ context, location }) =>
      Promise.all([
        context.queryClient.query({
          ...outsourcingReceiptsQueryOptions(
            outsourcingReceiptsSearchSchema.parse(location.search),
          ),
          staleTime: 'static',
        }),
        context.queryClient.query({
          ...supplierOptionsQueryOptions(),
          staleTime: 'static',
        }),
      ]),
    component: OutsourcingReceiptsPage,
    pendingComponent: PagePending,
  },
);
