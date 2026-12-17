import { z } from 'zod';

// Wire contract for POST /api/purchase-requests/:purchaseRequestId/archive — shared by
// ArchivePurchaseRequestDialog's form and the server function's validator. The backend copies the
// reason into each line it marks "Không mua", whose column holds 500 characters.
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
