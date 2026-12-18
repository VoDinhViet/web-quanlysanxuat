import { createServerFn } from '@tanstack/react-start';
import { http, logHttpError } from '@/lib/http';
import type { IqcStats } from '@/lib/types/iqc.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export const getIqcStats = createServerFn({ method: 'GET' }).handler(
  async (): Promise<IqcStats> => {
    try {
      const response = await http.get<IqcStats>('/api/iqc/stats');

      return response.data;
    } catch (error) {
      logHttpError(error, 'getIqcStats');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  },
);
