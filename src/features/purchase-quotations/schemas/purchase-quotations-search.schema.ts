import { z } from 'zod';

import { PurchaseQuotationStatus } from '@/lib/types/purchase-quotation.type';

export const purchaseQuotationsSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(PurchaseQuotationStatus).optional().catch(undefined),
  startDate: z.iso.date().optional().catch(undefined),
  endDate: z.iso.date().optional().catch(undefined),
});

export type PurchaseQuotationsSearchSchema = z.infer<
  typeof purchaseQuotationsSearchSchema
>;
