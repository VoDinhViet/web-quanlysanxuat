import { z } from 'zod';

import { OrderStatus } from '@/lib/types/order.type';

export const ordersSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(OrderStatus).optional().catch(undefined),
  assignedUserId: z.string().trim().min(1).optional().catch(undefined),
  itemId: z.uuid().optional().catch(undefined),
  orderDateFrom: z.iso.date().optional().catch(undefined),
  orderDateTo: z.iso.date().optional().catch(undefined),
  order: z.enum(['ASC', 'DESC']).optional().catch(undefined),
});

export type OrdersSearchSchema = z.infer<typeof ordersSearchSchema>;
