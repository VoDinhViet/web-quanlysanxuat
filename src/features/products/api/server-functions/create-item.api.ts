import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { createProductSchema } from '@/features/products/schemas/create-product.schema';
import { resolveApiFileId, resolveApiFileIds } from '@/lib/file-field.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

// The form holds the whole uploaded-file object so it can render a preview; the
// backend only wants the file id(s).
const createProductPayloadSchema = createProductSchema.transform(
  ({ image, files, ...rest }) => ({
    ...rest,
    type: 'FG' as const,
    imageFileId: resolveApiFileId(image, 'create'),
    fileIds: resolveApiFileIds(files),
  }),
);

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateItemErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'item.error.code_exists':
      return 'Mã + phiên bản này đã tồn tại.';
    case 'file.error.not_found':
      return 'File đính kèm không còn tồn tại. Vui lòng tải lên lại.';
    case 'item.error.customer_required':
      return 'Vui lòng chọn khách hàng.';
    case 'unit.error.not_found':
      return 'Đơn vị tính không tồn tại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const createItem = createServerFn({ method: 'POST' })
  .validator(createProductPayloadSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post('/api/items', data);
    } catch (error) {
      logHttpError(error, 'createItem');

      throw new Error(resolveCreateItemErrorMessage(error));
    }
  });
