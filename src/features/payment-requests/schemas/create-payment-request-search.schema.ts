import { z } from 'zod';

export const createPaymentRequestSearchSchema = z.object({
  supplierId: z.uuid().optional().catch(undefined),
  receiptIds: z.array(z.uuid()).optional().catch(undefined),
});
