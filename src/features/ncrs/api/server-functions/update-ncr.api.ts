import { createServerFn } from '@tanstack/react-start';
import { updateNcrSchema } from '@/features/ncrs/schemas/update-ncr.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateNcrErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'ncr.error.not_found':
      return 'Không tìm thấy NCR.';
    case 'ncr.error.invalid_status':
      return 'NCR không còn ở trạng thái phù hợp. Vui lòng tải lại trang.';
    case 'ncr.error.quantity_exceeds_ng':
      return 'SL sửa chữa + làm mới + chấp nhận đặc biệt không được vượt SL hàng lỗi.';
    case 'department.error.not_found':
      return 'Bộ phận đã chọn không tồn tại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền sửa NCR.';
    case 'ncr.error.operation_ncr_rework_not_supported':
      return 'NCR công đoạn chưa sửa chữa được, chỉ chấp nhận đặc biệt hoặc làm mới cụm.';
    case 'ncr.error.remake_partner_supplied':
      return 'Cụm có vật tư khách cấp nên không làm mới được, chỉ chấp nhận đặc biệt hoặc ghi nhận.';
    case 'ncr.error.remake_step_not_found':
      return 'Không xác định được công đoạn NG trong BOM của cụm nên không làm mới được.';
    case 'ncr.error.rejected_quantity_exceeds_uncovered':
      return 'SL NG vượt phần NG của công đoạn chưa lập NCR.';
    case 'ncr.error.auto_generated_not_editable':
      return 'NCR tự sinh từ OQC không sửa được SL hàng lỗi.';
    case 'ncr.error.rework_operation_invalid':
      return 'Công đoạn sửa chữa không thuộc quy trình của sản phẩm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const updateNcr = createServerFn({ method: 'POST' })
  .validator(updateNcrSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { ncrId, ...payload } = data;
      await http.patch(`/api/ncrs/${ncrId}`, payload);
    } catch (error) {
      logHttpError(error, 'updateNcr');

      throw new Error(resolveUpdateNcrErrorMessage(error));
    }
  });
