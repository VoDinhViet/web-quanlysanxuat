import { z } from 'zod';

export const productionJobDetailTabs = ['info', 'bom', 'operations'] as const;

export type ProductionJobDetailTab = (typeof productionJobDetailTabs)[number];

export const productionJobDetailSearchSchema = z.object({
  tab: z.enum(productionJobDetailTabs).catch('info'),
  page: z.number().int().min(1).optional().catch(undefined),
  limit: z
    .union([z.literal(10), z.literal(20), z.literal(50)])
    .optional()
    .catch(undefined),
  q: z.string().trim().min(1).optional().catch(undefined),
});

export type ProductionJobDetailSearchSchema = z.infer<
  typeof productionJobDetailSearchSchema
>;
