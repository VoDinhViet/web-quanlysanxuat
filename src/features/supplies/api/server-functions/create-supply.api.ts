import { createServerFn } from '@tanstack/react-start';

import { createSupplySchema } from '@/features/supplies/schemas/create-supply.schema';
import { resolveApiFileId } from '@/lib/file-field.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const createSupplyPayloadSchema = createSupplySchema.transform(
  ({ image, ...rest }) => ({
    ...rest,
    type: 'SUPPLY' as const,
    imageFileId: resolveApiFileId(image, 'create'),
  }),
);

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateSupplyErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'item.error.code_exists':
      return 'Mã vật tư đã tồn tại.';
    case 'item.error.supply_code_required':
      return 'Vui lòng nhập mã vật tư.';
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
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const createSupply = createServerFn({ method: 'POST' })
  .validator(createSupplyPayloadSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post('/api/items', data);
    } catch (error) {
      logHttpError(error, 'createSupply');

      throw new Error(resolveCreateSupplyErrorMessage(error));
    }
  });
