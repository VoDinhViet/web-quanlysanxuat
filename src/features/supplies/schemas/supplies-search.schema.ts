import { z } from 'zod';

import { ItemStatus } from '@/lib/types/item.type';

export const suppliesSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  partnerId: z.string().trim().min(1).optional().catch(undefined),
  itemCategoryId: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(ItemStatus).optional().catch(undefined),
  order: z.enum(['ASC', 'DESC']).optional().catch(undefined),
});

export type SuppliesSearchSchema = z.infer<typeof suppliesSearchSchema>;
