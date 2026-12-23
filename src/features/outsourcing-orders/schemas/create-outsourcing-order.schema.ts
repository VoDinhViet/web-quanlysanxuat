import { z } from 'zod';

const createOutsourcingOrderItemFields = {
  productionJobOperationId: z.string().trim().min(1),
  productionJobBomItemId: z.string().trim().min(1),
  itemId: z.string().trim().min(1).nullable(),
  job: z.object({
    id: z.string().trim().min(1),
    code: z.string(),
  }),
  bomItem: z.object({
    code: z.string(),
    name: z.string(),
  }),
  operation: z.object({
    operationId: z.string().trim().min(1).nullable(),
    code: z.string(),
    name: z.string(),
  }),
  unit: z
    .object({
      id: z.string(),
      code: z.string(),
      name: z.string(),
    })
    .nullable(),
  image: z.object({ url: z.string() }).nullable().optional(),
  plannedQuantity: z.number(),
  sentQuantity: z.number(),
  remainingQuantity: z.number(),
  quantity: z
    .number('SL gửi phải lớn hơn 0')
    .positive('SL gửi phải lớn hơn 0')
    .optional()
    .pipe(z.number('SL gửi phải lớn hơn 0')),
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

export const createOutsourcingOrderItemSchema = z
  .object(createOutsourcingOrderItemFields)
  .refine((item) => item.quantity <= item.remainingQuantity, {
    message: 'SL gửi lần này không được vượt SL còn được phép gửi',
    path: ['quantity'],
  });

export function getOutsourcingItemOperationKey(item: {
  operation: { operationId: string | null; code: string };
}): string {
  return item.operation.operationId ?? item.operation.code;
}

export type CreateOutsourcingOrderItemValue = z.input<
  typeof createOutsourcingOrderItemSchema
>;

export const createOutsourcingOrderSchema = z
  .object({
    supplierId: z.string().trim().min(1, 'Vui lòng chọn nhà cung cấp gia công'),
    sendDate: z.string().trim().min(1, 'Vui lòng chọn ngày gửi đi'),
    expectedReturnDate: z.string().trim(),
    note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự'),
    items: z
      .array(createOutsourcingOrderItemSchema)
      .min(1, 'Cần chọn ít nhất một chi tiết cần gia công'),
  })
  .refine(
    (value) =>
      !value.expectedReturnDate || value.expectedReturnDate >= value.sendDate,
    {
      message: 'Ngày cần nhận về không được trước ngày gửi đi',
      path: ['expectedReturnDate'],
    },
  )
  .refine(
    (value) =>
      new Set(value.items.map(getOutsourcingItemOperationKey)).size <= 1,
    {
      message: 'Mỗi phiếu chỉ được gửi gia công 1 công đoạn',
      path: ['items'],
    },
  );

export type CreateOutsourcingOrderSchema = z.input<
  typeof createOutsourcingOrderSchema
>;

export const createOutsourcingOrderFormDefaultValues: CreateOutsourcingOrderSchema =
  {
    supplierId: '',
    sendDate: '',
    expectedReturnDate: '',
    note: '',
    items: [],
  };
