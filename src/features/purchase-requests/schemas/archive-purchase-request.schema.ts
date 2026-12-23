import { z } from 'zod';

export const archivePurchaseRequestSchema = z.object({
  purchaseRequestId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do lưu trữ')
    .max(500, 'Lý do tối đa 500 ký tự'),
});

export type ArchivePurchaseRequestSchema = z.infer<
  typeof archivePurchaseRequestSchema
>;
