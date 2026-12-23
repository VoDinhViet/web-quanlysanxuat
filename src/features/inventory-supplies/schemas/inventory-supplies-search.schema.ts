import { z } from 'zod';

import { isoDateFilter } from '@/lib/zod-transforms';

export const inventorySuppliesSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  supplierId: z.string().trim().min(1).optional().catch(undefined),
  itemCategoryId: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(['NORMAL', 'WARNING', 'SHORTAGE']).optional().catch(undefined),
  asOfDate: isoDateFilter,
});

export type InventorySuppliesSearchSchema = z.infer<
  typeof inventorySuppliesSearchSchema
>;
