import { z } from 'zod';

export const createOutsourcingOrderSearchSchema = z.object({
  productionJobId: z.string().trim().min(1).optional().catch(undefined),
  operationId: z.string().trim().min(1).optional().catch(undefined),
});

export type CreateOutsourcingOrderSearchSchema = z.infer<
  typeof createOutsourcingOrderSearchSchema
>;
