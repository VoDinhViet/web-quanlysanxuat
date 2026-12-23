import { z } from 'zod';

export const rejectPurchaseQuotationSchema = z.object({
  purchaseQuotationId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do từ chối')
    .max(1000, 'Lý do tối đa 1000 ký tự'),
});

export type RejectPurchaseQuotationSchema = z.infer<
  typeof rejectPurchaseQuotationSchema
>;
