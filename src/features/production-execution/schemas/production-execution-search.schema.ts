import { z } from 'zod';

import { productionOperationProgressStatusOrder } from '@/lib/types/production-job.type';

export const ALL_OPERATIONS = 'all';

export const OPERATION_SORTS = [
  'default',
  'name',
  'remainingJobCount',
] as const;

export type OperationSort = (typeof OPERATION_SORTS)[number];

export const productionExecutionSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  operationStatus: z
    .enum(productionOperationProgressStatusOrder)
    .optional()
    .catch(undefined),
  partnerId: z.string().trim().min(1).optional().catch(undefined),
  dueDateFrom: z.iso.date().optional().catch(undefined),
  dueDateTo: z.iso.date().optional().catch(undefined),
  operationId: z.string().trim().min(1).optional().catch(undefined),
  ready: z.literal(true).optional().catch(undefined),
  operationSort: z.enum(OPERATION_SORTS).optional().catch(undefined),
});

export type ProductionExecutionSearchSchema = z.infer<
  typeof productionExecutionSearchSchema
>;

export type ProductionExecutionFilters = Pick<
  ProductionExecutionSearchSchema,
  'q' | 'partnerId' | 'dueDateFrom' | 'dueDateTo' | 'operationSort'
>;
