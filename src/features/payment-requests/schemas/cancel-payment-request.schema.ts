import { z } from 'zod';

export const cancelPaymentRequestSchema = z.object({
  paymentRequestId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do huỷ')
    .max(1000, 'Lý do tối đa 1000 ký tự'),
});

export type CancelPaymentRequestSchema = z.infer<
  typeof cancelPaymentRequestSchema
>;
