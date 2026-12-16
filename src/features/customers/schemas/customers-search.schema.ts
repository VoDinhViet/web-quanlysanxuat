import { z } from 'zod';

import { CustomerStatus } from '@/lib/types/customer.type';

// Mirrors the backend's GetCustomersReqDto (page, limit, q inherited from
// PageOptionsDto; status/customerGroupId are client-specific filters). The backend
// sorts newest-first and ignores the `order` param, so it isn't sent here.
export const customersSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z
    .union([z.literal(6), z.literal(10), z.literal(20), z.literal(50)])
    .catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(CustomerStatus).optional().catch(undefined),
  customerGroupId: z.string().trim().min(1).optional().catch(undefined),
});

export type CustomersSearchSchema = z.infer<typeof customersSearchSchema>;
