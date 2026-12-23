import { z } from 'zod';

export const usersSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(['WORKING', 'RESIGNED']).optional().catch(undefined),
  order: z.enum(['ASC', 'DESC']).optional().catch(undefined),
  departmentId: z.uuid().optional().catch(undefined),
  positionId: z.uuid().optional().catch(undefined),
  excludeOperationId: z.uuid().optional().catch(undefined),
});

export type UsersSearchSchema = z.infer<typeof usersSearchSchema>;
