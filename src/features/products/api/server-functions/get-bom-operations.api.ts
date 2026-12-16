import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { ProductOperation } from '@/lib/types/operation.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetBomOperationsErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const getBomOperationsSchema = z.object({
  itemId: z.uuid(),
  bomItemId: z.uuid(),
});

export const getBomOperations = createServerFn({ method: 'GET' })
  .validator(getBomOperationsSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<ProductOperation>> => {
    try {
      const response = await http.get<PaginatedResponse<ProductOperation>>(
        `/api/items/${data.itemId}/bom/items/${data.bomItemId}/operations`,
        { params: { limit: 100 } },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getBomOperations');

      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw notFound();
      }

      throw new Error(resolveGetBomOperationsErrorMessage(error));
    }
  });
