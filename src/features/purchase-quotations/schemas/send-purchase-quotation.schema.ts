import { z } from 'zod';

export const sendPurchaseQuotationSchema = z.object({
  purchaseQuotationId: z.uuid(),
});

export type SendPurchaseQuotationSchema = z.infer<
  typeof sendPurchaseQuotationSchema
>;
