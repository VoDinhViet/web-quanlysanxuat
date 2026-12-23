import { z } from 'zod';

import { IqcResult, IqcStatus } from '@/lib/types/iqc.type';

export const iqcSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  supplierId: z.string().trim().min(1).optional().catch(undefined),
  result: z.enum(IqcResult).optional().catch(undefined),
  status: z.enum(IqcStatus).optional().catch(undefined),
});

export type IqcSearchSchema = z.infer<typeof iqcSearchSchema>;
