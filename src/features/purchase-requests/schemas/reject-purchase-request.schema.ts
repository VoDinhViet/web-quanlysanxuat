import { z } from 'zod';

export const rejectPurchaseRequestSchema = z.object({
  purchaseRequestId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do từ chối')
    .max(1000, 'Lý do tối đa 1000 ký tự'),
});

export type RejectPurchaseRequestSchema = z.infer<
  typeof rejectPurchaseRequestSchema
>;
