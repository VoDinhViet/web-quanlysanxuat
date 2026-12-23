import { createFileRoute } from '@tanstack/react-router';

import { PagePending } from '@/components/shared/layouts/PagePending';
import { businessPartnersQueryOptions } from '@/features/business-partners/api';
import {
  productionExecutionOperationsQueryOptions,
  productionJobsByOperationQueryOptions,
} from '@/features/production-execution/api/options';
import { ProductionExecutionPage } from '@/features/production-execution/pages/ProductionExecutionPage';
import { productionExecutionSearchSchema } from '@/features/production-execution/schemas/production-execution-search.schema';

export const Route = createFileRoute('/(authed)/manage_/production-execution/')(
  {
    validateSearch: productionExecutionSearchSchema,
    loader: ({ context, location }) => {
      const search = productionExecutionSearchSchema.parse(location.search);

      return Promise.all([
        context.queryClient.query({
          ...productionExecutionOperationsQueryOptions({
            q: search.q,
            partnerId: search.partnerId,
            dueDateFrom: search.dueDateFrom,
            dueDateTo: search.dueDateTo,
          }),
          staleTime: 'static',
        }),
        search.operationId
          ? context.queryClient.query({
              ...productionJobsByOperationQueryOptions(search),
              staleTime: 'static',
            })
          : Promise.resolve(),
        context.queryClient.query({
          ...businessPartnersQueryOptions({ page: 1, limit: 20 }),
          staleTime: 'static',
        }),
      ]);
    },
    component: ProductionExecutionPage,
    pendingComponent: PagePending,
  },
);
