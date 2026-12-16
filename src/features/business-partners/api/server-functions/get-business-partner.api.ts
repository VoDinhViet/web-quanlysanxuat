import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { BusinessPartner } from '@/lib/types/business-partner.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetBusinessPartnerErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'business_partner.error.not_found':
      return 'Không tìm thấy khách hàng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getBusinessPartner = createServerFn({ method: 'GET' })
  .validator(z.object({ partnerId: z.uuid() }))
  .handler(async ({ data }): Promise<BusinessPartner> => {
    try {
      const response = await http.get<BusinessPartner>(
        `/api/business-partners/${data.partnerId}`,
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getBusinessPartner');

      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw notFound();
      }

      throw new Error(resolveGetBusinessPartnerErrorMessage(error));
    }
  });
