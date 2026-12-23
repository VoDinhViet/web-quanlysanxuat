import { z } from 'zod';

export const updateDepartmentStatusSchema = z.object({
  departmentId: z.uuid(),
  isActive: z.boolean(),
});
