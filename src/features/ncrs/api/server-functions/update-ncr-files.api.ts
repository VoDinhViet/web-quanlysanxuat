import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateNcrFilesErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'ncr.error.not_found':
      return 'Không tìm thấy phiếu NCR.';
    case 'ncr.error.invalid_status':
      return 'NCR đã đóng, không thể sửa file đính kèm.';
    case 'file.error.not_found':
      return 'Không tìm thấy file vừa tải lên. Vui lòng tải lại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền sửa file đính kèm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const updateNcrFiles = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      ncrId: z.uuid(),
      fileIds: z.array(z.uuid()).max(20),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.patch(`/api/ncrs/${data.ncrId}/files`, {
        fileIds: data.fileIds,
      });
    } catch (error) {
      logHttpError(error, 'updateNcrFiles');

      throw new Error(resolveUpdateNcrFilesErrorMessage(error));
    }
  });
