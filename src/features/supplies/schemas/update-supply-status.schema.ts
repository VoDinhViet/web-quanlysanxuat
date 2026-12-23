import { z } from 'zod';

import { ItemStatus } from '@/lib/types/item.type';

export const updateSupplyStatusSchema = z.object({
  supplyId: z.uuid(),
  status: z.enum(ItemStatus),
});

export type UpdateSupplyStatusSchema = z.infer<typeof updateSupplyStatusSchema>;
