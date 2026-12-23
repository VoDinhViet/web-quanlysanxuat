import { z } from 'zod';

export const approvePurchaseQuotationSchema = z.object({
  purchaseQuotationId: z.uuid(),
  selectedSuppliers: z
    .array(
      z.object({
        quotationItemId: z.uuid(),
        quotationItemSupplierId: z.uuid(),
      }),
    )
    .min(1, 'Cần chọn NCC thắng thầu cho ít nhất 1 vật tư'),
});

export type ApprovePurchaseQuotationSchema = z.infer<
  typeof approvePurchaseQuotationSchema
>;
