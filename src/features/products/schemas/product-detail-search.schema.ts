import { z } from 'zod';

export type ProductDetailTab = 'info' | 'boms' | 'supplies' | 'used-in';

export const productDetailTabSchema = z.enum([
  'info',
  'boms',
  'supplies',
  'used-in',
]);

export const productDetailSearchSchema = z.object({
  tab: productDetailTabSchema.catch('info'),
  page: z.number().int().min(1).optional().catch(undefined),
  limit: z
    .union([z.literal(10), z.literal(20), z.literal(50)])
    .optional()
    .catch(undefined),
  q: z.string().trim().min(1).optional().catch(undefined),
});

export type ProductDetailSearchSchema = z.infer<
  typeof productDetailSearchSchema
>;
