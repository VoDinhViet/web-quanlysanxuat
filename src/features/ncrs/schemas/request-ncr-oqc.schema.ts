import { z } from 'zod';

export const requestNcrOqcSchema = z.object({
  ncrId: z.uuid(),
  quantity: z.number().positive('SL phải lớn hơn 0').optional(),
});

export type RequestNcrOqcSchema = z.input<typeof requestNcrOqcSchema>;
