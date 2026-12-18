import { createServerFn } from '@tanstack/react-start';
import { http, logHttpError } from '@/lib/http';
import type { SupplierStats } from '@/lib/types/supplier.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export const getSupplierStats = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SupplierStats> => {
    try {
      const response = await http.get<SupplierStats>('/api/suppliers/stats');

      return response.data;
    } catch (error) {
      logHttpError(error, 'getSupplierStats');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  },
);
