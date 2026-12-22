import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { resolvePaymentRequestItemsErrorMessage } from '@/features/payment-requests/api/server-functions/resolve-payment-request-items-error';
import { http, logHttpError } from '@/lib/http';

// The backend answers 204, so the caller refetches the list.
export const createPaymentRequest = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      supplierId: z.uuid(),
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
      await http.post('/api/payment-requests', data);
    } catch (error) {
      logHttpError(error, 'createPaymentRequest');

      throw new Error(resolvePaymentRequestItemsErrorMessage(error));
    }
  });
