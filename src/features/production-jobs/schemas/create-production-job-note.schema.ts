import { z } from 'zod';

export const createProductionJobNoteSchema = z.object({
  productionJobId: z.uuid(),
  content: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập nội dung ghi chú')
    .max(1000, 'Ghi chú tối đa 1000 ký tự'),
});

export type CreateProductionJobNoteSchema = z.infer<
  typeof createProductionJobNoteSchema
>;
