import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { PermissionCode } from '@/lib/types/permission.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export type PermissionCatalogueAction = {
  code: PermissionCode;
  action: string;
  label: string;
  description?: string | null;
};

/** Mirrors the backend catalogue entry; its `resource` is what the matrix shows as a feature. */
export type PermissionCatalogueResource = {
  resource: string;
  /** Business block key this feature belongs to, e.g. "warehouse" — the backend already
   *  orders features by block, so the matrix only needs to bucket consecutive features sharing it. */
  block: string;
  blockLabel: string;
  label: string;
  description: string;
  permissions: PermissionCatalogueAction[];
};

function resolveGetPermissionCatalogueErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem danh mục quyền hạn.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getPermissionCatalogue = createServerFn({
  method: 'GET',
}).handler(async (): Promise<PermissionCatalogueResource[]> => {
  try {
    const response = await http.get<PermissionCatalogueResource[]>(
      '/api/roles/permissions',
    );
    return response.data;
  } catch (error) {
    logHttpError(error, 'getPermissionCatalogue');
    throw new Error(resolveGetPermissionCatalogueErrorMessage(error));
  }
});
