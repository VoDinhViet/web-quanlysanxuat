import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { Supply } from '@/lib/types/supply.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetSupplyErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'item.error.not_found':
      return 'Không tìm thấy vật tư.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getSupply = createServerFn({ method: 'GET' })
  .validator(z.object({ supplyId: z.uuid() }))
  .handler(async ({ data }): Promise<Supply> => {
    try {
      const response = await http.get<Supply>(`/api/items/${data.supplyId}`);

      return response.data;
    } catch (error) {
      logHttpError(error, 'getSupply');

      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw notFound();
      }

      throw new Error(resolveGetSupplyErrorMessage(error));
    }
  });
