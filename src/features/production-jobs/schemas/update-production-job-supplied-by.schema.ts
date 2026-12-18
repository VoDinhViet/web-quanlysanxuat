import { z } from 'zod';

import { SuppliedByParty } from '@/lib/types/bom-line.type';

// Wire contract for PATCH /api/production-jobs/:jobId/bom-nodes/:nodeId/supplied-by.
export const updateProductionJobSuppliedBySchema = z.object({
  productionJobId: z.uuid(),
  nodeId: z.uuid(),
  suppliedBy: z.enum(SuppliedByParty),
});

export type UpdateProductionJobSuppliedBySchema = z.input<
  typeof updateProductionJobSuppliedBySchema
>;
