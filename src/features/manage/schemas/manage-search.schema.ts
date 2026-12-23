import { z } from 'zod';

export const manageSearchSchema = z.object({
  startDate: z.iso.date().optional().catch(undefined),
  endDate: z.iso.date().optional().catch(undefined),
});

export type ManageSearchSchema = z.infer<typeof manageSearchSchema>;
