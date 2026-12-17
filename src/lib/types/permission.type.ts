/**
 * Mirror of the backend permission catalogue
 * (`be-quanlysanxuat/src/constants/permission.constant.ts`). Permissions are
 * `resource:action` strings granted to a role; `system:manage` is superadmin
 * god-mode and bypasses every check. Keep this list in sync with the backend.
 */
export const PERMISSION_CODES = [
  'system:manage',

  'users:create',
  'users:update',

  'roles:read',
  'roles:create',
  'roles:update',
  'roles:delete',

  'departments:read',
  'departments:create',
  'departments:update',
  'departments:delete',

  'positions:read',
  'positions:create',
  'positions:update',
  'positions:delete',

  'business-partners:read',
  'business-partners:create',
  'business-partners:update',
  'business-partners:delete',

  'items:read',
  'items:create',
  'items:update',
  'items:delete',
  'items:copy',
  'items:bom-manage',

  'operations:read',
  'operations:create',
  'operations:update',
  'operations:delete',

  'suppliers:read',
  'suppliers:create',
  'suppliers:update',
  'suppliers:delete',

  'orders:read',
  'orders:create',
  'orders:update',
  'orders:approve',
  'orders:delete',

  'inventory:read',
  'inventory:create',
  'inventory:update',
  'inventory:delete',
  'inventory:import',

  'finished-goods-receipts:read',
  'finished-goods-receipts:create',
  'finished-goods-receipts:update',
  'finished-goods-receipts:delete',

  'inventory-requisitions:read',
  'inventory-requisitions:create',
  'inventory-requisitions:update',
  'inventory-requisitions:delete',
  'inventory-requisitions:approve',

  'production:read',
  'production:create',
  'production:update',
  'production:approve',

  'production-execution:read',
  'production-execution:report',
  'production-execution:close',
  'production-execution:read-all',

  'purchase-requests:read',
  'purchase-requests:create',
  'purchase-requests:update',
  'purchase-requests:delete',
  'purchase-requests:approve',

  'purchasing:read',
  'purchasing:create',
  'purchasing:update',
  'purchasing:delete',
  'purchasing:approve',

  'iqc:read',
  'iqc:create',
  'iqc:update',
  'iqc:delete',

  'outsourcing:read',
  'outsourcing:create',
  'outsourcing:update',
  'outsourcing:delete',
  'outsourcing:approve',

  'oqc:read',
  'oqc:create',
  'oqc:update',
  'oqc:delete',

  'ncr:read',
  'ncr:create',
  'ncr:update',
  'ncr:delete',
  'ncr:approve',

  'outbound:read',
  'outbound:create',
  'outbound:update',
  'outbound:approve',
  'outbound:invoice',
  'outbound:delete',

  'reports:read',
] as const;

export type PermissionCode = (typeof PERMISSION_CODES)[number];

/** Any role holding this passes every authorization check (superadmin). */
export const SUPER_PERMISSION: PermissionCode = 'system:manage';
