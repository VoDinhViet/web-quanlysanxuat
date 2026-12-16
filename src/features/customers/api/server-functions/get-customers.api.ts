import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { Customer } from '@/lib/types/customer.type';
import { CustomerStatus } from '@/lib/types/customer.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetCustomersErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Broader than the customers feature's route-facing `customersSearchSchema`
// (page/limit restricted to 10|20|50, `.catch()` defaults for URL parsing,
// which stays local to that route) — this one only needs to stay wire-valid
// for the backend. The cross-domain reference dropdown (supplies/products/
// orders) no longer goes through here — it calls the dedicated
// GET /api/customers/options endpoint (get-customer-options.api.ts) instead.
const getCustomersSchema = z.object({
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  q: optional(z.string().trim()),
  status: z.enum(CustomerStatus).optional(),
  customerGroupId: z.string().trim().min(1).optional(),
});

export const getCustomers = createServerFn({ method: 'GET' })
  .validator(getCustomersSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<Customer>> => {
    try {
      const response = await http.get<PaginatedResponse<Customer>>(
        '/api/customers',
        { params: data },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getCustomers');

      throw new Error(resolveGetCustomersErrorMessage(error));
    }
  });
