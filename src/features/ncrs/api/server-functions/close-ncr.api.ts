import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCloseNcrErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'ncr.error.not_found':
      return 'Không tìm thấy NCR.';
    case 'ncr.error.invalid_status':
      return 'NCR không còn ở trạng thái phù hợp. Vui lòng tải lại trang.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền đóng NCR.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const closeNcr = createServerFn({ method: 'POST' })
  .validator(z.object({ ncrId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(`/api/ncrs/${data.ncrId}/close`);
    } catch (error) {
      logHttpError(error, 'closeNcr');

      throw new Error(resolveCloseNcrErrorMessage(error));
    }
  });
