import { z } from 'zod';

export const paymentRequestsSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  supplierId: z.string().trim().min(1).optional().catch(undefined),
  poCode: z.string().trim().min(1).optional().catch(undefined),
  status: z
    .enum(['DRAFT', 'PENDING', 'REJECTED', 'PAID', 'CANCELLED'])
    .optional()
    .catch(undefined),
  isUrgent: z.boolean().optional().catch(undefined),
  isStaleRejection: z.boolean().optional().catch(undefined),
  startDate: z.iso.date().optional().catch(undefined),
  endDate: z.iso.date().optional().catch(undefined),
});

export type PaymentRequestsSearchSchema = z.infer<
  typeof paymentRequestsSearchSchema
>;
