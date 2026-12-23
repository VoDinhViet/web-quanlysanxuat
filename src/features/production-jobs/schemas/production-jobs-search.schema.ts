import { z } from 'zod';

import { ProductionJobStatus } from '@/lib/types/production-job.type';

export const productionJobsSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(ProductionJobStatus).optional().catch(undefined),
  partnerId: z.string().trim().min(1).optional().catch(undefined),
  itemId: z.uuid().optional().catch(undefined),
  dueDateFrom: z.iso.date().optional().catch(undefined),
  dueDateTo: z.iso.date().optional().catch(undefined),
});

export type ProductionJobsSearchSchema = z.infer<
  typeof productionJobsSearchSchema
>;
