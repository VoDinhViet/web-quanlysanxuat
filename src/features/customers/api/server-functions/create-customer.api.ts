import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { createCustomerSchema } from '@/features/customers/schemas/create-customer.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { Customer } from '@/lib/types/customer.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateCustomerErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'customer.error.code_exists':
      return 'Mã khách hàng đã tồn tại.';
    case 'customer.error.tax_code_exists':
      return 'Mã số thuế đã tồn tại.';
    case 'customer_group.error.not_found':
      return 'Nhóm khách hàng không tồn tại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const createCustomer = createServerFn({ method: 'POST' })
  .validator(createCustomerSchema)
  .handler(async ({ data }): Promise<Customer> => {
    try {
      const response = await http.post<Customer>('/api/customers', data);

      return response.data;
    } catch (error) {
      logHttpError(error, 'createCustomer');

      throw new Error(resolveCreateCustomerErrorMessage(error));
    }
  });
