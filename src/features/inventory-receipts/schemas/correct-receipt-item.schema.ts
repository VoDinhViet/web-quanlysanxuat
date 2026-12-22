import { z } from 'zod';

// Wire contract for POST /api/inventory-receipts/:receiptId/items/:itemId/corrections.
// `quotationQuantity` is required by the backend only when the PO line has a quoted unit.
export const correctReceiptItemSchema = z.object({
  receiptId: z.uuid(),
  itemId: z.uuid(),
  quantity: z
    .number({ error: 'Vui lòng nhập số lượng đúng' })
    .min(0, 'Số lượng không được âm'),
  quotationQuantity: z.number().min(0, 'Số lượng không được âm').optional(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do')
    .max(500, 'Lý do tối đa 500 ký tự'),
});
