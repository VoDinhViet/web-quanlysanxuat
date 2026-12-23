import type { CreateInventoryReceiptSchema } from '@/features/inventory-receipts/schemas/create-inventory-receipt.schema';
import {
  createInventoryReceiptFormDefaultValues,
  createInventoryReceiptSchema,
} from '@/features/inventory-receipts/schemas/create-inventory-receipt.schema';
import { InventoryReceiptType } from '@/lib/types/inventory-receipt.type';

export const createInventoryReceiptReturnSchema = createInventoryReceiptSchema
  .refine((value) => Boolean(value.partnerId), {
    message: 'Vui lòng chọn khách hàng',
    path: ['partnerId'],
  })
  .refine((value) => Boolean(value.reason), {
    message: 'Vui lòng nhập PO / Lý do nhập',
    path: ['reason'],
  });

export const createInventoryReceiptReturnFormDefaultValues: CreateInventoryReceiptSchema =
  {
    ...createInventoryReceiptFormDefaultValues,
    receiptType: InventoryReceiptType.RETURN,
    requiresIqc: false,
  };
