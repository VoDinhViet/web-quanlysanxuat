import { z } from 'zod';

// Wire contract for POST /api/production-execution/operations/:jobOperationId/close — shared by
// CloseJobOperationDialog (src/components/shared/) and the server function's validator, so it sits
// in src/lib/ like create-job-operation-report.schema.ts. `jobOperationId` is the
// `production_job_operations` id, not the catalog operation id.
export const closeJobOperationSchema = z.object({
  jobOperationId: z.uuid(),
  reason: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập lý do đóng công đoạn')
    .max(500, 'Lý do tối đa 500 ký tự'),
});

export type CloseJobOperationSchema = z.infer<typeof closeJobOperationSchema>;

export const reopenJobOperationSchema = closeJobOperationSchema.pick({
  jobOperationId: true,
});

export type ReopenJobOperationSchema = z.infer<typeof reopenJobOperationSchema>;
