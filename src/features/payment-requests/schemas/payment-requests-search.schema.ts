import { z } from 'zod';

// Search schema for the payment-requests list page.
// Field names follow the same conventions as purchase-orders-search.schema.ts.
export const paymentRequestsSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.union([z.literal(10), z.literal(20), z.literal(50)]).catch(10),
  // Mã YCTT / Mã PO keyword
  q: z.string().trim().min(1).optional().catch(undefined),
  // Filter by supplier
  supplierId: z.string().trim().min(1).optional().catch(undefined),
  // Filter by PO code (plain string, not an id — matches the mockup filter)
  poCode: z.string().trim().min(1).optional().catch(undefined),
  // Status filter
  status: z
    .enum(['DRAFT', 'PENDING', 'REJECTED', 'PAID', 'CANCELLED'])
    .optional()
    .catch(undefined),
  // Urgency filter: true = gấp, false = bình thường
  isUrgent: z.boolean().optional().catch(undefined),
  // Only requests rejected too long ago without being sent again.
  isStaleRejection: z.boolean().optional().catch(undefined),
  // Date range (ISO yyyy-MM-dd) — matches the "Từ ngày / Đến ngày" DateRangePicker pair
  startDate: z.iso.date().optional().catch(undefined),
  endDate: z.iso.date().optional().catch(undefined),
});

export type PaymentRequestsSearchSchema = z.infer<
  typeof paymentRequestsSearchSchema
>;
