import { createServerFn } from '@tanstack/react-start';
import { http, logHttpError } from '@/lib/http';
import type { CountryRef } from '@/lib/types/supplier.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export const getCountries = createServerFn({ method: 'GET' }).handler(
  async (): Promise<CountryRef[]> => {
    try {
      const response = await http.get<CountryRef[]>('/api/countries');

      return response.data;
    } catch (error) {
      logHttpError(error, 'getCountries');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  },
);
