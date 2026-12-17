import { z } from 'zod';

// `NONE` clears the allowance; PERCENT and QUANTITY are mutually exclusive, which is the shape the
// backend enforces (PATCH /api/production-orders/:id/ng-allowance, E369).
export const ngAllowanceModes = ['NONE', 'PERCENT', 'QUANTITY'] as const;

export type NgAllowanceMode = (typeof ngAllowanceModes)[number];

export const updateProductionOrderNgAllowanceSchema = z
  .object({
    productionOrderId: z.uuid(),
    mode: z.enum(ngAllowanceModes),
    value: z
      .number('Vui lòng nhập mức NG')
      .min(0, 'Mức NG không được âm')
      .optional(),
  })
  .superRefine((data, context) => {
    if (data.mode === 'NONE') return;

    if (data.value === undefined) {
      context.addIssue({
        code: 'custom',
        path: ['value'],
        message: 'Vui lòng nhập mức NG',
      });
    } else if (data.mode === 'PERCENT' && data.value > 100) {
      context.addIssue({
        code: 'custom',
        path: ['value'],
        message: 'Mức NG theo % tối đa 100',
      });
    }
  });

export type UpdateProductionOrderNgAllowanceSchema = z.infer<
  typeof updateProductionOrderNgAllowanceSchema
>;
