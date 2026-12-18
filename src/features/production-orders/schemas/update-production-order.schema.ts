import { z } from 'zod';

// Wire contract for PATCH /api/production-orders/:productionOrderId — also the client-side
// onSubmit validator for the decision table. No integer refinement or upper bound: the backend
// column is numeric(18,4) and its DTO only enforces >= 0 — a line can be produced over the
// order quantity on purpose.
export const updateProductionOrderItemSchema = z
  .object({
    orderItemId: z.uuid(),
    quantity: z
      .number('Số lượng phải là số không âm')
      .min(0, 'Số lượng phải là số không âm')
      .optional()
      .pipe(z.number('Số lượng phải là số không âm')),
    // Accepted NG: either a percent or a fixed quantity, never both. The field the user is not
    // editing stays undefined.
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
        message: 'NG không vượt số lượng sản xuất',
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

// Only used for withForm's type inference in the detail screen's own section component — the
// real values always come from ProductionOrderDetailPage's own `defaultValues` (one row per
// item on the production order, built from the query response), so an empty `items` here is
// harmless.
export const updateProductionOrderFormDefaultValues: UpdateProductionOrderSchema =
  {
    productionOrderId: '',
    items: [],
  };
