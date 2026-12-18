import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { Unit } from '@/lib/types/unit.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetUnitErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'unit.error.not_found':
      return 'Không tìm thấy đơn vị tính.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getUnit = createServerFn({ method: 'GET' })
  .validator(z.object({ unitId: z.uuid() }))
  .handler(async ({ data }): Promise<Unit> => {
    try {
      const response = await http.get<Unit>(`/api/units/${data.unitId}`);

      return response.data;
    } catch (error) {
      logHttpError(error, 'getUnit');

      throw new Error(resolveGetUnitErrorMessage(error));
    }
  });
