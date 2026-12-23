import { z } from 'zod';

export const closePurchaseOrderSchema = z.object({
  purchaseOrderId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do đóng sớm')
    .max(1000, 'Lý do tối đa 1000 ký tự'),
});

export type ClosePurchaseOrderSchema = z.infer<typeof closePurchaseOrderSchema>;
