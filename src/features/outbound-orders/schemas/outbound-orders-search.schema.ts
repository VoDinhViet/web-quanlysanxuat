import { z } from 'zod';

import {
  FulfillmentType,
  OutboundOrderInvoiceStatus,
  OutboundOrderStatus,
} from '@/lib/types/outbound-order.type';

export const outboundOrdersSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(20),
  q: z.string().trim().min(1).optional().catch(undefined),
  partnerId: z.string().trim().min(1).optional().catch(undefined),
  poNo: z.string().trim().min(1).optional().catch(undefined),
  itemCode: z.string().trim().min(1).optional().catch(undefined),
  itemName: z.string().trim().min(1).optional().catch(undefined),
  itemId: z.uuid().optional().catch(undefined),
  status: z.enum(OutboundOrderStatus).optional().catch(undefined),
  fulfillmentType: z.enum(FulfillmentType).optional().catch(undefined),
  invoiceStatus: z.enum(OutboundOrderInvoiceStatus).optional().catch(undefined),
  startDate: z.iso.date().optional().catch(undefined),
  endDate: z.iso.date().optional().catch(undefined),
});

export type OutboundOrdersSearchSchema = z.infer<
  typeof outboundOrdersSearchSchema
>;
