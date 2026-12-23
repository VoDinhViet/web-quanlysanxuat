import { z } from 'zod';

export const rejectPaymentRequestSchema = z.object({
  paymentRequestId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do từ chối')
    .max(1000, 'Lý do tối đa 1000 ký tự'),
});

export type RejectPaymentRequestSchema = z.infer<
  typeof rejectPaymentRequestSchema
>;
