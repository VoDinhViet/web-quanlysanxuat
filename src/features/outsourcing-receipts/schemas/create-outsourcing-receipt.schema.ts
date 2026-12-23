import { z } from 'zod';

const createOutsourcingReceiptItemFields = {
  outsourcingOrderItemId: z.string().trim().min(1),
  outsourcingOrderId: z.string().trim().min(1),
  outsourcingOrderCode: z.string(),
  sendDate: z.string(),
  supplierId: z.string().trim().min(1),
  supplierName: z.string(),
  productionJobCode: z.string().nullable(),
  itemCode: z.string(),
  itemName: z.string(),
  image: z.object({ url: z.string() }).nullable().optional(),
  unitName: z.string(),
  operationCode: z.string(),
  operationName: z.string(),
  sentQuantity: z.number(),
  receivedQuantity: z.number(),
  remainingQuantity: z.number(),
  quantity: z
    .number('SL nhận phải lớn hơn 0')
    .positive('SL nhận phải lớn hơn 0')
    .optional()
    .pipe(z.number('SL nhận phải lớn hơn 0')),
  weight: z
    .number('Trọng lượng phải là số ≥ 0')
    .min(0, 'Trọng lượng phải là số ≥ 0')
    .optional(),
  area: z
    .number('Diện tích phải là số ≥ 0')
    .min(0, 'Diện tích phải là số ≥ 0')
    .optional(),
  note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự'),
};

export const createOutsourcingReceiptItemSchema = z
  .object(createOutsourcingReceiptItemFields)
  .refine((item) => item.quantity <= item.remainingQuantity, {
    message: 'SL nhận lần này không được vượt SL còn lại',
    path: ['quantity'],
  });

export type CreateOutsourcingReceiptItemValue = z.input<
  typeof createOutsourcingReceiptItemSchema
>;

export const createOutsourcingReceiptSchema = z.object({
  supplierId: z.string().trim().min(1, 'Vui lòng chọn nhà cung cấp'),
  receiptDate: z.string().trim().min(1, 'Vui lòng chọn ngày nhận'),
  requiresIqc: z.boolean(),
  items: z
    .array(createOutsourcingReceiptItemSchema)
    .min(1, 'Cần chọn ít nhất một dòng cần nhận'),
});

export type CreateOutsourcingReceiptSchema = z.input<
  typeof createOutsourcingReceiptSchema
>;

export const createOutsourcingReceiptFormDefaultValues: CreateOutsourcingReceiptSchema =
  {
    supplierId: '',
    receiptDate: '',
    requiresIqc: false,
    items: [],
  };
