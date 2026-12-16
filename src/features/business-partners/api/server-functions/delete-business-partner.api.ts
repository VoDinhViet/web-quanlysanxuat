import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveDeleteBusinessPartnerErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'business_partner.error.not_found':
      return 'Không tìm thấy khách hàng.';
    case 'business_partner.error.in_use':
      return 'Khách hàng đang được sử dụng ở đơn hàng, không thể xoá.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const deleteBusinessPartner = createServerFn({ method: 'POST' })
  .validator(z.object({ partnerId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.delete(`/api/business-partners/${data.partnerId}`);
    } catch (error) {
      logHttpError(error, 'deleteBusinessPartner');

      throw new Error(resolveDeleteBusinessPartnerErrorMessage(error));
    }
  });
