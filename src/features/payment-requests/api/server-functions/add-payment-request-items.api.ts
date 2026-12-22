import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { resolvePaymentRequestItemsErrorMessage } from '@/features/payment-requests/api/server-functions/resolve-payment-request-items-error';
import { http, logHttpError } from '@/lib/http';

// Only while the request is DRAFT or REJECTED.
export const addPaymentRequestItems = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      paymentRequestId: z.uuid(),
      items: z
        .array(
          z.object({
            inventoryReceiptItemId: z.uuid(),
            billedQuantity: z.number().positive(),
          }),
        )
        .min(1),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(`/api/payment-requests/${data.paymentRequestId}/items`, {
        items: data.items,
      });
    } catch (error) {
      logHttpError(error, 'addPaymentRequestItems');

      throw new Error(resolvePaymentRequestItemsErrorMessage(error));
    }
  });
