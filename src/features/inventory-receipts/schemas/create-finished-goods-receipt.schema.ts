import { z } from 'zod';

import {
  getReceiptDateRange,
  RECEIPT_DATE_OUT_OF_RANGE_MESSAGE,
} from '@/features/inventory-receipts/constants/receipt-date';

import { inventoryReceiptItemFormSchema } from '@/features/inventory-receipts/schemas/inventory-receipt-item-form.schema';
import { emptyToUndefined, toIsoDate } from '@/lib/zod-transforms';

export const createFinishedGoodsReceiptSchema = z.object({
  receiptDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày chứng từ')
    .refine((value) => {
      const { min, max } = getReceiptDateRange();
      return value >= min && value <= max;
    }, RECEIPT_DATE_OUT_OF_RANGE_MESSAGE)
    .transform(toIsoDate),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do nhập kho')
    .max(500, 'Lý do tối đa 500 ký tự'),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToUndefined),
  items: z
    .array(inventoryReceiptItemFormSchema)
    .min(1, 'Phiếu cần ít nhất một dòng thành phẩm'),
});

export type CreateFinishedGoodsReceiptSchema = z.input<
  typeof createFinishedGoodsReceiptSchema
>;

export const createFinishedGoodsReceiptFormDefaultValues: CreateFinishedGoodsReceiptSchema =
  {
    receiptDate: '',
    reason: '',
    note: '',
    items: [],
  };
