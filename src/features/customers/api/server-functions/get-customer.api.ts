import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { Customer } from '@/lib/types/customer.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetCustomerErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'customer.error.not_found':
      return 'Không tìm thấy khách hàng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getCustomer = createServerFn({ method: 'GET' })
  .validator(z.object({ customerId: z.uuid() }))
  .handler(async ({ data }): Promise<Customer> => {
    try {
      const response = await http.get<Customer>(
        `/api/customers/${data.customerId}`,
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getCustomer');

      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw notFound();
      }

      throw new Error(resolveGetCustomerErrorMessage(error));
    }
  });
