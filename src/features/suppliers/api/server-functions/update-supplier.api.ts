import { createServerFn } from '@tanstack/react-start';

import { updateSupplierSchema } from '@/features/suppliers/schemas/update-supplier.schema';
import { resolveApiFileId, resolveApiFileIds } from '@/lib/file-field.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

type SupplierRepresentativePayload = {
  name: string;
  phoneNumber?: string;
  isPrimary: boolean;
};

function buildRepresentativesPayload(
  name?: string,
  phoneNumber?: string,
): SupplierRepresentativePayload[] {
  return name ? [{ name, phoneNumber, isPrimary: true }] : [];
}

const updateSupplierPayloadSchema = updateSupplierSchema.transform(
  ({ logo, files, representativeName, representativePhone, ...rest }) => ({
    ...rest,
    logoFileId: resolveApiFileId(logo, 'update'),
    fileIds: resolveApiFileIds(files),
    representatives: buildRepresentativesPayload(
      representativeName,
      representativePhone,
    ),
  }),
);

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateSupplierErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'supplier.error.tax_code_exists':
      return 'Mã số thuế đã tồn tại.';
    case 'supplier.error.code_exists':
      return 'Mã nhà cung cấp đã tồn tại.';
    case 'supplier.error.not_found':
      return 'Không tìm thấy nhà cung cấp.';
    case 'file.error.not_found':
      return 'File đính kèm không còn tồn tại. Vui lòng tải lên lại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const updateSupplier = createServerFn({ method: 'POST' })
  .validator(updateSupplierPayloadSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { supplierId, ...payload } = data;

      await http.patch(`/api/suppliers/${supplierId}`, payload);
    } catch (error) {
      logHttpError(error, 'updateSupplier');

      throw new Error(resolveUpdateSupplierErrorMessage(error));
    }
  });
