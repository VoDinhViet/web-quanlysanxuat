import type { CreateInventoryReceiptSchema } from '@/features/inventory-receipts/schemas/create-inventory-receipt.schema';
import {
  createInventoryReceiptFormDefaultValues,
  createInventoryReceiptSchema,
} from '@/features/inventory-receipts/schemas/create-inventory-receipt.schema';
import { InventoryReceiptType } from '@/lib/types/inventory-receipt.type';

export const createInventoryReceiptOtherSchema =
  createInventoryReceiptSchema.refine((value) => Boolean(value.reason), {
    message: 'Vui lòng nhập lý do nhập kho',
    path: ['reason'],
  });

export const createInventoryReceiptOtherFormDefaultValues: CreateInventoryReceiptSchema =
  {
    ...createInventoryReceiptFormDefaultValues,
    receiptType: InventoryReceiptType.OTHER,
    requiresIqc: false,
  };
