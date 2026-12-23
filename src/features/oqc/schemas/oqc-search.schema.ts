import { z } from 'zod';

import { IqcResult } from '@/lib/types/iqc.type';
import { OqcDisposition, OqcStatus } from '@/lib/types/oqc.type';

export const oqcSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  itemId: z.uuid().optional().catch(undefined),
  result: z.enum(IqcResult).optional().catch(undefined),
  status: z.enum(OqcStatus).optional().catch(undefined),
  disposition: z.enum(OqcDisposition).optional().catch(undefined),
  startDate: z.iso.date().optional().catch(undefined),
  endDate: z.iso.date().optional().catch(undefined),
});

export type OqcSearchSchema = z.infer<typeof oqcSearchSchema>;
