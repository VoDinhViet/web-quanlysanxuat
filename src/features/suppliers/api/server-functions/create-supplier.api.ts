import { createServerFn } from '@tanstack/react-start';

import { createSupplierSchema } from '@/features/suppliers/schemas/create-supplier.schema';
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

const createSupplierPayloadSchema = createSupplierSchema.transform(
  ({ logo, files, representativeName, representativePhone, ...rest }) => ({
    ...rest,
    logoFileId: resolveApiFileId(logo, 'create'),
    fileIds: resolveApiFileIds(files),
    representatives: buildRepresentativesPayload(
      representativeName,
      representativePhone,
    ),
  }),
);

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateSupplierErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'supplier.error.tax_code_exists':
      return 'Mã số thuế đã tồn tại.';
    case 'supplier.error.code_exists':
      return 'Mã nhà cung cấp đã tồn tại.';
    case 'file.error.not_found':
      return 'File đính kèm không còn tồn tại. Vui lòng tải lên lại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const createSupplier = createServerFn({ method: 'POST' })
  .validator(createSupplierPayloadSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post('/api/suppliers', data);
    } catch (error) {
      logHttpError(error, 'createSupplier');

      throw new Error(resolveCreateSupplierErrorMessage(error));
    }
  });
