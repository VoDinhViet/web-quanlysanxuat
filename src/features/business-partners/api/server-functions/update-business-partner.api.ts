import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { updateBusinessPartnerSchema } from '@/features/business-partners/schemas/update-business-partner.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { BusinessPartner } from '@/lib/types/business-partner.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateBusinessPartnerErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'business_partner.error.not_found':
      return 'Không tìm thấy khách hàng.';
    case 'business_partner.error.code_exists':
      return 'Mã khách hàng đã tồn tại.';
    case 'business_partner.error.tax_code_exists':
      return 'Mã số thuế đã tồn tại.';
    case 'business_partner.error.person_in_use':
      return 'Người liên hệ đang được đơn hàng sử dụng, không thể xoá.';
    case 'partner_group.error.not_found':
      return 'Nhóm khách hàng không tồn tại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const updateBusinessPartner = createServerFn({ method: 'POST' })
  .validator(updateBusinessPartnerSchema)
  .handler(async ({ data }): Promise<BusinessPartner> => {
    try {
      const { partnerId, ...payload } = data;
      const response = await http.patch<BusinessPartner>(
        `/api/business-partners/${partnerId}`,
        payload,
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'updateBusinessPartner');

      throw new Error(resolveUpdateBusinessPartnerErrorMessage(error));
    }
  });
