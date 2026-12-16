import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveDeleteCustomerErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'customer.error.not_found':
      return 'Không tìm thấy khách hàng.';
    case 'customer.error.in_use':
      return 'Khách hàng đang được sử dụng ở đơn hàng, không thể xoá.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const deleteCustomer = createServerFn({ method: 'POST' })
  .validator(z.object({ customerId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.delete(`/api/customers/${data.customerId}`);
    } catch (error) {
      logHttpError(error, 'deleteCustomer');

      throw new Error(resolveDeleteCustomerErrorMessage(error));
    }
  });
