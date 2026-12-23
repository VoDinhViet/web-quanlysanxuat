import { z } from 'zod';

import { PurchaseLedgerStatus } from '@/lib/types/purchase-ledger.type';

export const purchaseLedgerSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(PurchaseLedgerStatus).optional().catch(undefined),
  requesterId: z.string().trim().min(1).optional().catch(undefined),
  supplierId: z.uuid().optional().catch(undefined),
  createdStartDate: z.iso.date().optional().catch(undefined),
  createdEndDate: z.iso.date().optional().catch(undefined),
  neededStartDate: z.iso.date().optional().catch(undefined),
  neededEndDate: z.iso.date().optional().catch(undefined),
  hasRemainingQuotation: z.boolean().optional().catch(undefined),
});

export type PurchaseLedgerSearchSchema = z.infer<
  typeof purchaseLedgerSearchSchema
>;
