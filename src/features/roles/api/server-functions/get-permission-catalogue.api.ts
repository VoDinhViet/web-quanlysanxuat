import { createServerFn } from '@tanstack/react-start';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { PermissionCode } from '@/lib/types/permission.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export type PermissionCatalogueAction = {
  code: PermissionCode;
  action: string;
  label: string;
  description?: string | null;
};

export type PermissionCatalogueResource = {
  resource: string;
  block: string;
  blockLabel: string;
  label: string;
  description: string;
  permissions: PermissionCatalogueAction[];
};

function resolveGetPermissionCatalogueErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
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
