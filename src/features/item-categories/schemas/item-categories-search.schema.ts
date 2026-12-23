import { z } from 'zod';

export const itemCategoriesSearchSchema = z.object({
  q: z.string().trim().min(1).optional().catch(undefined),
});

export type ItemCategoriesSearchSchema = z.infer<
  typeof itemCategoriesSearchSchema
>;
