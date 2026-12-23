import { createServerFn } from '@tanstack/react-start';
import { createNcrSchema } from '@/features/ncrs/schemas/create-ncr.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateNcrErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'ncr.error.partner_required':
      return 'NCR khách hàng cần chọn khách hàng.';
    case 'ncr.error.department_required':
      return 'Vui lòng chọn bộ phận phát sinh NCR.';
    case 'ncr.error.operation_rejected_quantity_required':
      return 'SL hàng lỗi phải lớn hơn 0. Nếu công đoạn không còn SL NG nào chưa lập NCR, hãy báo cáo SL NG trước.';
    case 'ncr.error.rejected_quantity_exceeds_uncovered':
      return 'SL NG vượt phần NG của công đoạn chưa lập NCR.';
    case 'production_job.error.invalid_status_transition':
      return 'Job không còn ở trạng thái sản xuất — không lập NCR công đoạn được.';
    case 'item.error.not_found':
      return 'Sản phẩm không tồn tại.';
    case 'department.error.not_found':
      return 'Bộ phận đã chọn không tồn tại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền tạo NCR.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const createNcr = createServerFn({ method: 'POST' })
  .validator(createNcrSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post('/api/ncrs', data);
    } catch (error) {
      logHttpError(error, 'createNcr');

      throw new Error(resolveCreateNcrErrorMessage(error));
    }
  });
