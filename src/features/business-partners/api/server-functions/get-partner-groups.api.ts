import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { PartnerGroupRef } from '@/lib/types/business-partner.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetPartnerGroupsErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getPartnerGroups = createServerFn({ method: 'GET' }).handler(
  async (): Promise<PartnerGroupRef[]> => {
    try {
      const response = await http.get<PaginatedResponse<PartnerGroupRef>>(
        '/api/partner-groups',
        { params: { limit: 100 } },
      );

      return response.data.data;
    } catch (error) {
      logHttpError(error, 'getPartnerGroups');

      throw new Error(resolveGetPartnerGroupsErrorMessage(error));
    }
  },
);
