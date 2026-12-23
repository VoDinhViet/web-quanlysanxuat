import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { usersSearchSchema } from '@/features/users/schemas/users-search.schema';
import { getErrorCodeFromArrayBuffer } from '@/lib/export';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'nhan-su.xlsx';

function resolveExportUsersErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (getErrorCodeFromArrayBuffer(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel danh sách nhân sự.';
    case 'export.error.too_many_rows':
      return 'Danh sách có quá 10.000 dòng. Vui lòng thu hẹp bộ lọc rồi xuất lại.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const exportUsersParamsSchema = usersSearchSchema.pick({
  q: true,
  status: true,
  departmentId: true,
  positionId: true,
});

export type ExportUsersResult = { base64: string; filename: string };

export const exportUsers = createServerFn({ method: 'GET' })
  .validator(exportUsersParamsSchema)
  .handler(async ({ data }): Promise<ExportUsersResult> => {
    try {
      const response = await http.get<ArrayBuffer>('/api/users/export', {
        params: data,
        responseType: 'arraybuffer',
      });

      const disposition = response.headers['content-disposition'] as
        | string
        | undefined;
      const filename =
        /filename="?([^"]+)"?/.exec(disposition ?? '')?.[1] ??
        defaultExportFilename;

      return {
        base64: Buffer.from(response.data).toString('base64'),
        filename,
      };
    } catch (error) {
      logHttpError(error, 'exportUsers');

      throw new Error(resolveExportUsersErrorMessage(error));
    }
  });
