import { z } from 'zod';

import { decimalFormatter } from '@/lib/currency';

export const updateProductionOrderItemSchema = z
  .object({
    orderItemId: z.uuid(),
    quantity: z
      .number('Số lượng phải là số không âm')
      .min(0, 'Số lượng phải là số không âm')
      .optional()
      .pipe(z.number('Số lượng phải là số không âm')),
    ngPercent: z
      .number('NG % phải từ 0 đến 100')
      .min(0, 'NG % phải từ 0 đến 100')
      .max(100, 'NG % phải từ 0 đến 100')
      .optional(),
    ngQuantity: z
      .number('NG phải là số không âm')
      .min(0, 'NG phải là số không âm')
      .optional(),
  })
  .superRefine((item, context) => {
    if (item.ngPercent === undefined && item.ngQuantity === undefined) {
      const message = 'Nhập NG chấp nhận';
      context.addIssue({ code: 'custom', message, path: ['ngPercent'] });
      context.addIssue({ code: 'custom', message, path: ['ngQuantity'] });
    }
    if (item.ngQuantity !== undefined && item.ngQuantity > item.quantity) {
      context.addIssue({
        code: 'custom',
        message: `Tối đa ${decimalFormatter.format(item.quantity)}`,
        path: ['ngQuantity'],
      });
    }
  });

export const updateProductionOrderSchema = z.object({
  productionOrderId: z.uuid(),
  items: z.array(updateProductionOrderItemSchema),
});

export type UpdateProductionOrderSchema = z.input<
  typeof updateProductionOrderSchema
>;

export const updateProductionOrderFormDefaultValues: UpdateProductionOrderSchema =
  {
    productionOrderId: '',
    items: [],
  };
