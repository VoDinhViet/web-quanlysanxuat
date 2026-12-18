import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveDeleteBomLineErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'bom_item.error.not_found':
      return 'Không tìm thấy dòng BOM.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const deleteBomLine = createServerFn({ method: 'POST' })
  .validator(z.object({ productId: z.uuid(), bomLineId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.delete(
        `/api/items/${data.productId}/bom/lines/${data.bomLineId}`,
      );
    } catch (error) {
      logHttpError(error, 'deleteBomLine');

      throw new Error(resolveDeleteBomLineErrorMessage(error));
    }
  });
