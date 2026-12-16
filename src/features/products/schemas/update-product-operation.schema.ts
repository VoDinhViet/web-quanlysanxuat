import { z } from 'zod';

export const updateProductOperationSchema = z.object({
  sortOrder: z.number().int().min(0),
});
