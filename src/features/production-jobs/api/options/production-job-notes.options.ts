import { queryOptions } from '@tanstack/react-query';

import { getProductionJobNotes } from '@/features/production-jobs/api/server-functions/get-production-job-notes.api';

export const productionJobNotesPageLimit = 10;

export const productionJobNotesQueryOptions = (
  productionJobId: string,
  page: number,
) =>
  queryOptions({
    queryKey: ['production-jobs', 'notes', productionJobId, page],
    queryFn: () =>
      getProductionJobNotes({
        data: { productionJobId, page, limit: productionJobNotesPageLimit },
      }),
  });
