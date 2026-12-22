import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { OperationSupplyStatus } from '@/lib/types/supply-status.type';

const GENERIC_ERROR_MESSAGE = 'Không kiểm tra được vật tư đã lãnh.';

function resolveGetSupplyStatusErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem vật tư của công đoạn.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getSupplyStatus = createServerFn({ method: 'GET' })
  .validator(
    z.object({ jobOperationId: z.uuid(), quantity: z.number().min(0) }),
  )
  .handler(async ({ data }): Promise<OperationSupplyStatus> => {
    try {
      const response = await http.get<OperationSupplyStatus>(
        `/api/production-execution/operations/${data.jobOperationId}/supply-status`,
        { params: { quantity: data.quantity } },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getSupplyStatus');

      throw new Error(resolveGetSupplyStatusErrorMessage(error));
    }
  });
