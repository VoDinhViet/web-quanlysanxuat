import { z } from 'zod';

import {
  getReceiptDateRange,
  RECEIPT_DATE_OUT_OF_RANGE_MESSAGE,
} from '@/features/inventory-receipts/constants/receipt-date';

const inventoryReceiptPurchaseItemFields = {
  purchaseOrderItemId: z.string().trim().min(1),
  purchaseOrderCode: z.string(),
  itemId: z.string().trim().min(1),
  itemCode: z.string(),
  itemName: z.string(),
  itemUnit: z.string(),
  itemImage: z.object({ url: z.string() }).nullable(),
  itemOnHand: z.number(),
  requestedQuantity: z.number(),
  remainingQuantity: z.number().optional(),
  quantity: z
    .number('Số lượng nhận phải lớn hơn 0')
    .positive('Số lượng nhận phải lớn hơn 0')
    .optional()
    .pipe(z.number('Số lượng nhận phải lớn hơn 0')),
  quotationUnit: z.string().nullable().optional(),
  orderedQuotationQuantity: z.number().nullable().optional(),
  quotationQuantity: z
    .number('Số lượng báo giá phải lớn hơn 0')
    .positive('Số lượng báo giá phải lớn hơn 0')
    .optional(),
  note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự'),
};

export const inventoryReceiptPurchaseItemSchema = z
  .object(inventoryReceiptPurchaseItemFields)
  .refine(
    (item) => {
      const limit =
        item.remainingQuantity !== undefined && item.remainingQuantity > 0
          ? item.remainingQuantity
          : item.requestedQuantity;
      return item.quantity <= limit;
    },
    {
      message: 'SL nhận lần này không được lớn hơn SL còn lại cần nhận',
      path: ['quantity'],
    },
  );
export type InventoryReceiptPurchaseItemValue = z.input<
  typeof inventoryReceiptPurchaseItemSchema
>;

export const createInventoryReceiptPurchaseFormSchema = z.object({
  receiptDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày nhập')
    .refine((value) => {
      const { min, max } = getReceiptDateRange();
      return value >= min && value <= max;
    }, RECEIPT_DATE_OUT_OF_RANGE_MESSAGE),
  purchaseOrderIds: z
    .array(z.string().trim().min(1))
    .min(1, 'Vui lòng chọn ít nhất một PO cần nhập'),
  requiresIqc: z.enum(['no', 'yes']),
  items: z
    .array(inventoryReceiptPurchaseItemSchema)
    .min(1, 'Cần ít nhất một dòng vật tư'),
});

export type CreateInventoryReceiptPurchaseFormSchema = z.input<
  typeof createInventoryReceiptPurchaseFormSchema
>;

export const createInventoryReceiptPurchaseFormDefaultValues: CreateInventoryReceiptPurchaseFormSchema =
  {
    receiptDate: '',
    purchaseOrderIds: [],
    requiresIqc: 'no',
    items: [],
  };
