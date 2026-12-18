import { createServerFn } from '@tanstack/react-start';
import { http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { SupplierGroupRef } from '@/lib/types/supplier.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export const getSupplierGroups = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SupplierGroupRef[]> => {
    try {
      const response = await http.get<PaginatedResponse<SupplierGroupRef>>(
        '/api/supplier-groups',
        { params: { limit: 100 } },
      );

      return response.data.data;
    } catch (error) {
      logHttpError(error, 'getSupplierGroups');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  },
);
