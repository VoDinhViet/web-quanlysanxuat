import { z } from 'zod';

import { PurchaseOrderProgress } from '@/lib/types/purchase-order.type';

export const purchaseOrdersSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  progress: z.enum(PurchaseOrderProgress).optional().catch(undefined),
  isOverdue: z.boolean().optional().catch(undefined),
  supplierId: z.string().trim().min(1).optional().catch(undefined),
  startDate: z.iso.date().optional().catch(undefined),
  endDate: z.iso.date().optional().catch(undefined),
  hasRemainingReceipt: z.boolean().optional().catch(undefined),
  supplyKeyword: z.string().trim().min(1).optional().catch(undefined),
});

export type PurchaseOrdersSearchSchema = z.infer<
  typeof purchaseOrdersSearchSchema
>;
