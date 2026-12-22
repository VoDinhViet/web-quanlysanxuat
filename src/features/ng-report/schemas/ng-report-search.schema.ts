import { z } from 'zod';

import { ngSummaryGroupBys } from '@/lib/types/ng-summary.type';

// Mirrors the backend's GetNgSummaryReq (GET /api/reports/ng-summary). Every field carries
// `.catch(...)` so a hand-mangled URL degrades gracefully instead of taking the route down.
export const ngReportSearchSchema = z.object({
  groupBy: z.enum(ngSummaryGroupBys).catch('PRODUCTION_ORDER'),
  startDate: z.iso.date().optional().catch(undefined),
  endDate: z.iso.date().optional().catch(undefined),
  customerId: z.uuid().optional().catch(undefined),
  productionOrderId: z.uuid().optional().catch(undefined),
  productionJobId: z.uuid().optional().catch(undefined),
});

export type NgReportSearchSchema = z.infer<typeof ngReportSearchSchema>;
