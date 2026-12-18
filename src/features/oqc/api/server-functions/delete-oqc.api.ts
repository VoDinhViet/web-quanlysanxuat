import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveDeleteOqcErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'oqc_inspection.error.not_found':
      return 'Không tìm thấy phiếu OQC.';
    case 'oqc_inspection.error.not_deletable':
      return 'Chỉ xoá được phiếu chưa kiểm.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xoá phiếu OQC.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Xoá cứng — chỉ khi còn NOT_INSPECTED. Xem OqcDetailActions.tsx.
export const deleteOqc = createServerFn({ method: 'POST' })
  .validator(z.object({ oqcId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.delete(`/api/oqc/${data.oqcId}`);
    } catch (error) {
      logHttpError(error, 'deleteOqc');

      throw new Error(resolveDeleteOqcErrorMessage(error));
    }
  });
