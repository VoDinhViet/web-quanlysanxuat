import { z } from 'zod';

import { InventoryRequisitionStatus } from '@/lib/types/inventory-requisition.type';

// Mirrors the filters this screen sends to `GetInventoryRequisitionsReqDto`: `q` (requisition
// code), `status` and `createdBy` (the user who drew the materials).
export const inventoryRequisitionsSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined), // Mã phiếu lãnh
  status: z.enum(InventoryRequisitionStatus).optional().catch(undefined),
  createdBy: z.uuid().optional().catch(undefined),
});

export type InventoryRequisitionsSearchSchema = z.infer<
  typeof inventoryRequisitionsSearchSchema
>;
