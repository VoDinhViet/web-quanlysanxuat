import { z } from 'zod';

export const productionExecutionJobSearchSchema = z.object({
  operationId: z.string().trim().min(1).optional().catch(undefined),
});

export type ProductionExecutionJobSearchSchema = z.infer<
  typeof productionExecutionJobSearchSchema
>;
