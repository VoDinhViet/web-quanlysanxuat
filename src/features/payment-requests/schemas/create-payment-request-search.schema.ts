import { z } from 'zod';

// Receipts ticked in advance by the shortcut on a receipt or a purchase order.
export const createPaymentRequestSearchSchema = z.object({
  supplierId: z.uuid().optional().catch(undefined),
  receiptIds: z.array(z.uuid()).optional().catch(undefined),
});
