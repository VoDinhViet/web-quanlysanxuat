import { z } from 'zod';

import { isoDateFilter } from '@/lib/zod-transforms';

export const inventoryProductsSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(20),
  q: z.string().trim().min(1).optional().catch(undefined),
  asOfDate: isoDateFilter,
});

export type InventoryProductsSearchSchema = z.infer<
  typeof inventoryProductsSearchSchema
>;
