import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { CustomerGroupRef } from '@/lib/types/customer.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetCustomerGroupsErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getCustomerGroups = createServerFn({ method: 'GET' }).handler(
  async (): Promise<CustomerGroupRef[]> => {
    try {
      const response = await http.get<PaginatedResponse<CustomerGroupRef>>(
        '/api/customer-groups',
        { params: { limit: 100 } },
      );

      return response.data.data;
    } catch (error) {
      logHttpError(error, 'getCustomerGroups');

      throw new Error(resolveGetCustomerGroupsErrorMessage(error));
    }
  },
);
