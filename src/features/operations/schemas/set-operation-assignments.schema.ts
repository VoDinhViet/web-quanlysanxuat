import { z } from 'zod';

export const setOperationAssignmentsSchema = z.object({
  operationId: z.uuid(),
  userIds: z.array(z.uuid()),
});

export type SetOperationAssignmentsSchema = z.input<
  typeof setOperationAssignmentsSchema
>;
