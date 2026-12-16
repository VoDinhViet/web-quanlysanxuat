import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { createBusinessPartnerSchema } from '@/features/business-partners/schemas/create-business-partner.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { BusinessPartner } from '@/lib/types/business-partner.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateBusinessPartnerErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'business_partner.error.code_exists':
      return 'Mã khách hàng đã tồn tại.';
    case 'business_partner.error.tax_code_exists':
      return 'Mã số thuế đã tồn tại.';
    case 'partner_group.error.not_found':
      return 'Nhóm khách hàng không tồn tại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const createBusinessPartner = createServerFn({ method: 'POST' })
  .validator(createBusinessPartnerSchema)
  .handler(async ({ data }): Promise<BusinessPartner> => {
    try {
      const response = await http.post<BusinessPartner>(
        '/api/business-partners',
        data,
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'createBusinessPartner');

      throw new Error(resolveCreateBusinessPartnerErrorMessage(error));
    }
  });
