import { z } from 'zod';

import { ItemStatus } from '@/lib/types/item.type';

export const productsSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(ItemStatus).optional().catch(undefined),
  partnerId: z.string().trim().min(1).optional().catch(undefined),
  order: z.enum(['ASC', 'DESC']).optional().catch(undefined),
});

export type ProductsSearchSchema = z.infer<typeof productsSearchSchema>;
