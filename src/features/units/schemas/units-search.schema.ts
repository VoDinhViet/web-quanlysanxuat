import { z } from 'zod';

import { UnitStatus, UnitType } from '@/lib/types/unit.type';

export const unitsSearchSchema = z.object({
  q: z.string().trim().min(1).optional().catch(undefined),
  type: z.enum(UnitType).optional().catch(undefined),
  status: z.enum(UnitStatus).optional().catch(undefined),
});

export type UnitsSearchSchema = z.infer<typeof unitsSearchSchema>;
