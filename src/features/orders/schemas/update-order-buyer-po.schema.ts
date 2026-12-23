import { z } from 'zod';

export const updateOrderBuyerPoSchema = z.object({
  orderId: z.uuid(),
  buyerPoNo: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập số PO')
    .max(100, 'Số PO tối đa 100 ký tự'),
});

export type UpdateOrderBuyerPoSchema = z.infer<typeof updateOrderBuyerPoSchema>;
