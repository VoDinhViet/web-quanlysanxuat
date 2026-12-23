import { z } from 'zod';

import {
  getReceiptDateRange,
  RECEIPT_DATE_OUT_OF_RANGE_MESSAGE,
} from '@/features/inventory-receipts/constants/receipt-date';

import { inventoryReceiptItemFormSchema } from '@/features/inventory-receipts/schemas/inventory-receipt-item-form.schema';
import { InventoryReceiptType } from '@/lib/types/inventory-receipt.type';
import { emptyToUndefined, toIsoDate } from '@/lib/zod-transforms';

export const createInventoryReceiptSchema = z.object({
  code: z
    .string()
    .trim()
    .max(50, 'Mã tối đa 50 ký tự')
    .transform(emptyToUndefined),
  receiptType: z.enum(InventoryReceiptType),
  receiptDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày chứng từ')
    .refine((value) => {
      const { min, max } = getReceiptDateRange();
      return value >= min && value <= max;
    }, RECEIPT_DATE_OUT_OF_RANGE_MESSAGE)
    .transform(toIsoDate),
  supplierId: z.string().trim().transform(emptyToUndefined),
  partnerId: z.string().trim().transform(emptyToUndefined),
  purchaseRequestId: z.string().trim().transform(emptyToUndefined),
  productionOrderId: z.string().trim().transform(emptyToUndefined),
  productionJobId: z.string().trim().transform(emptyToUndefined),
  requiresIqc: z.boolean().optional(),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToUndefined),
  reason: z
    .string()
    .trim()
    .max(500, 'Lý do tối đa 500 ký tự')
    .transform(emptyToUndefined),
  items: z
    .array(inventoryReceiptItemFormSchema)
    .min(1, 'Phiếu cần ít nhất một dòng vật tư'),
});

export type CreateInventoryReceiptSchema = z.input<
  typeof createInventoryReceiptSchema
>;

export const createInventoryReceiptFormDefaultValues: CreateInventoryReceiptSchema =
  {
    code: '',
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
