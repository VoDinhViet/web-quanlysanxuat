import { z } from 'zod';

export const cancelPurchaseOrderSchema = z.object({
  purchaseOrderId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do huỷ')
    .max(1000, 'Lý do tối đa 1000 ký tự'),
  reopenQuotation: z.boolean().optional(),
});

export type CancelPurchaseOrderSchema = z.infer<
  typeof cancelPurchaseOrderSchema
>;
