import type { z } from 'zod';

import { productionJobsSearchSchema } from '@/features/production-jobs/schemas/production-jobs-search.schema';

export const productionJobStatsSearchSchema = productionJobsSearchSchema.pick({
  q: true,
  partnerId: true,
  itemId: true,
  dueDateFrom: true,
  dueDateTo: true,
});

export type ProductionJobStatsSearchSchema = z.infer<
  typeof productionJobStatsSearchSchema
>;
