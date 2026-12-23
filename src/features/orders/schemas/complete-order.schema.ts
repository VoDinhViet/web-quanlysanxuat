import { z } from 'zod';

export const completeOrderSchema = z.object({
  orderId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do hoàn thành đơn')
    .max(500, 'Lý do tối đa 500 ký tự'),
});

export type CompleteOrderSchema = z.infer<typeof completeOrderSchema>;
