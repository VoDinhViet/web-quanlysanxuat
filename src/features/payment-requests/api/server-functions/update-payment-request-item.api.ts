import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { resolvePaymentRequestItemsErrorMessage } from '@/features/payment-requests/api/server-functions/resolve-payment-request-items-error';
import { http, logHttpError } from '@/lib/http';

// Changes the quantity billed by one receipt line.
export const updatePaymentRequestItem = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      paymentRequestId: z.uuid(),
      itemId: z.uuid(),
      billedQuantity: z.number().positive(),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.patch(
        `/api/payment-requests/${data.paymentRequestId}/items/${data.itemId}`,
        {
          billedQuantity: data.billedQuantity,
        },
      );
    } catch (error) {
      logHttpError(error, 'updatePaymentRequestItem');

      throw new Error(resolvePaymentRequestItemsErrorMessage(error));
    }
  });
