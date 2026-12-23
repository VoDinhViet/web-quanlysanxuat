import { z } from 'zod';

import { inventoryReceiptItemFormSchema } from '@/features/inventory-receipts/schemas/inventory-receipt-item-form.schema';
import { InventoryReceiptType } from '@/lib/types/inventory-receipt.type';
import { emptyToNull, toIsoDate } from '@/lib/zod-transforms';

export const updateInventoryReceiptSchema = z.object({
  receiptId: z.uuid(),
  receiptType: z.enum(InventoryReceiptType),
  receiptDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày chứng từ')
    .transform(toIsoDate),
  supplierId: z.string().trim().transform(emptyToNull),
  partnerId: z.string().trim().transform(emptyToNull),
  purchaseRequestId: z.string().trim().transform(emptyToNull),
  productionOrderId: z.string().trim().transform(emptyToNull),
  productionJobId: z.string().trim().transform(emptyToNull),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToNull),
  reason: z
    .string()
    .trim()
    .max(500, 'Lý do tối đa 500 ký tự')
    .transform(emptyToNull),
  items: z
    .array(inventoryReceiptItemFormSchema)
    .min(1, 'Phiếu cần ít nhất một dòng vật tư'),
});

export type UpdateInventoryReceiptSchema = z.input<
  typeof updateInventoryReceiptSchema
>;

export const updateInventoryReceiptFormDefaultValues: UpdateInventoryReceiptSchema =
  {
    receiptId: '',
    receiptType: InventoryReceiptType.PURCHASE,
    receiptDate: '',
    supplierId: '',
    partnerId: '',
    purchaseRequestId: '',
    productionOrderId: '',
    productionJobId: '',
    note: '',
    reason: '',
    items: [],
  };
