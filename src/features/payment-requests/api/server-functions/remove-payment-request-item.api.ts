import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { resolvePaymentRequestItemsErrorMessage } from '@/features/payment-requests/api/server-functions/resolve-payment-request-items-error';
import { http, logHttpError } from '@/lib/http';

// The removed quantity goes back to the billable list.
export const removePaymentRequestItem = createServerFn({ method: 'POST' })
  .validator(z.object({ paymentRequestId: z.uuid(), itemId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.delete(
        `/api/payment-requests/${data.paymentRequestId}/items/${data.itemId}`,
      );
    } catch (error) {
      logHttpError(error, 'removePaymentRequestItem');

      throw new Error(resolvePaymentRequestItemsErrorMessage(error));
    }
  });
