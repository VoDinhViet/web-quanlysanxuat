import { z } from 'zod';

export const closeJobOperationSchema = z.object({
  jobOperationId: z.uuid(),
  reason: z.string().trim().max(500, 'Lý do tối đa 500 ký tự'),
});

export type CloseJobOperationSchema = z.infer<typeof closeJobOperationSchema>;

export const reopenJobOperationSchema = closeJobOperationSchema.pick({
  jobOperationId: true,
});

export type ReopenJobOperationSchema = z.infer<typeof reopenJobOperationSchema>;
