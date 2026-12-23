import { z } from 'zod';

import { InventoryDocumentStatus } from '@/lib/types/outsourcing-receipt.type';

export const outsourcingReceiptsSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  supplierId: z.string().trim().min(1).optional().catch(undefined),
  status: z
    .enum([InventoryDocumentStatus.POSTED, InventoryDocumentStatus.CANCELLED])
    .optional()
    .catch(undefined),
  requiresIqc: z.boolean().optional().catch(undefined),
  startDate: z.iso.date().optional().catch(undefined),
  endDate: z.iso.date().optional().catch(undefined),
});

export type OutsourcingReceiptsSearchSchema = z.infer<
  typeof outsourcingReceiptsSearchSchema
>;
