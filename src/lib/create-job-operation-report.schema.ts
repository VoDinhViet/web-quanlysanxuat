import { z } from 'zod';

import { fileFieldSchema } from '@/lib/file-field.schema';
import { emptyToUndefined } from '@/lib/zod-transforms';

export const createJobOperationReportSchema = z.object({
  jobOperationId: z.uuid(),
  completedQuantityDelta: z
    .number('SL hoàn thành phải là số')
    .min(0, 'SL hoàn thành không được nhỏ hơn 0.'),
  rejectedQuantityDelta: z
    .number('SL không đạt phải là số')
    .min(0, 'SL không đạt không được nhỏ hơn 0.'),
  note: z
    .string()
    .trim()
    .max(500, 'Ghi chú tối đa 500 ký tự.')
    .transform(emptyToUndefined),
  images: z.array(fileFieldSchema),
});

export type CreateJobOperationReportSchema = z.infer<
  typeof createJobOperationReportSchema
>;
