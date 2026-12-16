import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { updateCustomerSchema } from '@/features/customers/schemas/update-customer.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { Customer } from '@/lib/types/customer.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateCustomerErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'customer.error.not_found':
      return 'Không tìm thấy khách hàng.';
    case 'customer.error.code_exists':
      return 'Mã khách hàng đã tồn tại.';
    case 'customer.error.tax_code_exists':
      return 'Mã số thuế đã tồn tại.';
    case 'customer.error.contact_in_use':
      return 'Người liên hệ đang được đơn hàng sử dụng, không thể xoá.';
    case 'customer_group.error.not_found':
      return 'Nhóm khách hàng không tồn tại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const updateCustomer = createServerFn({ method: 'POST' })
  .validator(updateCustomerSchema)
  .handler(async ({ data }): Promise<Customer> => {
    try {
      const { customerId, ...payload } = data;
      const response = await http.patch<Customer>(
        `/api/customers/${customerId}`,
        payload,
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'updateCustomer');

      throw new Error(resolveUpdateCustomerErrorMessage(error));
    }
  });
