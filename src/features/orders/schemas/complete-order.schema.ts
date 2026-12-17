import { z } from 'zod';

// Wire contract for POST /api/orders/:orderId/complete — shared by CompleteOrderDialog's form and
// the server function's validator. The backend stores the reason in a 500-character column.
export const completeOrderSchema = z.object({
  orderId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do hoàn thành đơn')
    .max(500, 'Lý do tối đa 500 ký tự'),
});

export type CompleteOrderSchema = z.infer<typeof completeOrderSchema>;
