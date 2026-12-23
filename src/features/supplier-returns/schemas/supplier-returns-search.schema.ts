import { z } from 'zod';

import { InventoryDocumentStatus } from '@/lib/types/supplier-return.type';

export const supplierReturnsSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  supplyKeyword: z.string().trim().min(1).optional().catch(undefined),
  supplierId: z.string().trim().min(1).optional().catch(undefined),
  poCode: z.string().trim().min(1).optional().catch(undefined),
  iqcCode: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(InventoryDocumentStatus).optional().catch(undefined),
});

export type SupplierReturnsSearchSchema = z.infer<
  typeof supplierReturnsSearchSchema
>;
