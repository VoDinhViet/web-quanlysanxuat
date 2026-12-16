import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { updateSupplySchema } from '@/features/supplies/schemas/update-supply.schema';
import { resolveApiFileId } from '@/lib/file-field.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

// `image` carries a display URL the backend has no field for — only the file id goes on the
// wire. No `type` on the wire — this feature never changes an item's type away from SUPPLY.
const updateSupplyPayloadSchema = updateSupplySchema.transform(
  ({ image, ...rest }) => ({
    ...rest,
    imageFileId: resolveApiFileId(image, 'update'),
  }),
);

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateSupplyErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'item.error.not_found':
      return 'Không tìm thấy vật tư.';
    case 'item.error.code_exists':
      return 'Mã vật tư đã tồn tại.';
    case 'file.error.not_found':
      return 'File đính kèm không còn tồn tại. Vui lòng tải lên lại.';
    case 'unit.error.not_found':
      return 'Đơn vị tính không tồn tại.';
    case 'business_partner.error.not_found':
      return 'Khách hàng không tồn tại.';
    case 'item_category.error.not_found':
      return 'Nhóm vật tư không tồn tại.';
    case 'supplier.error.not_found':
      return 'Nhà cung cấp không tồn tại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    case 'item.error.in_use':
      return 'Không đổi được mã hoặc đơn vị tính vì vật tư đã có chứng từ sử dụng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const updateSupply = createServerFn({ method: 'POST' })
  .validator(updateSupplyPayloadSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { supplyId, ...payload } = data;
      await http.patch(`/api/items/${supplyId}`, payload);
    } catch (error) {
      logHttpError(error, 'updateSupply');

      throw new Error(resolveUpdateSupplyErrorMessage(error));
    }
  });
