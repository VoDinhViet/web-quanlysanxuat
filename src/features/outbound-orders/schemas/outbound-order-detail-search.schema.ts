import { z } from 'zod';

export const outboundOrderDetailModes = ['view', 'edit'] as const;

export type OutboundOrderDetailMode = (typeof outboundOrderDetailModes)[number];

export const outboundOrderDetailSearchSchema = z.object({
  mode: z.enum(outboundOrderDetailModes).catch('view'),
});

export type OutboundOrderDetailSearchSchema = z.infer<
  typeof outboundOrderDetailSearchSchema
>;
