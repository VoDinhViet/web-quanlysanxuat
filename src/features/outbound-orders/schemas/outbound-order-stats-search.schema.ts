import type { z } from 'zod';

import { outboundOrdersSearchSchema } from '@/features/outbound-orders/schemas/outbound-orders-search.schema';

export const outboundOrderStatsSearchSchema = outboundOrdersSearchSchema.pick({
  q: true,
  partnerId: true,
  poNo: true,
  itemCode: true,
  itemName: true,
  fulfillmentType: true,
  startDate: true,
  endDate: true,
});

export type OutboundOrderStatsSearchSchema = z.infer<
  typeof outboundOrderStatsSearchSchema
>;
