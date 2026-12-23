import type { MakeRouteMatchUnion } from '@tanstack/react-router';

import { hasPermission } from '@/lib/permissions';
import type { PermissionCode } from '@/lib/types/permission.type';
import type { FileRouteTypes } from '@/routeTree.gen';

export type ManageRoutePath = Exclude<
  Extract<FileRouteTypes['fullPaths'], `/manage${string}`>,
  `${string}/`
>;

type MatchedRoutePath = MakeRouteMatchUnion['fullPath'];

const routePermissions: Record<ManageRoutePath, PermissionCode | null> = {
  '/manage': null,

  '/manage/business-partners': 'business-partners:read',
  '/manage/business-partners/create': 'business-partners:create',
  '/manage/business-partners/$partnerId/update': 'business-partners:update',

  '/manage/departments': 'departments:read',
  '/manage/departments/$departmentId': 'departments:read',

  '/manage/finished-goods-issues': 'inventory:read',

  '/manage/finished-goods-receipts': 'finished-goods-receipts:read',
  '/manage/finished-goods-receipts/create-receipt':
    'finished-goods-receipts:create',
  '/manage/finished-goods-receipts/$inventoryReceiptId':
    'finished-goods-receipts:read',
  '/manage/inventory-issues': 'inventory:read',
  '/manage/inventory-issues/$issueId': 'inventory:read',

  '/manage/inventory-supplies': 'inventory:read',
  '/manage/inventory-products': 'inventory:read',
  '/manage/inventory-products/$itemId': 'inventory:read',

  '/manage/inventory-receipts': 'inventory:read',
  '/manage/inventory-receipts/create-receipt': 'inventory:create',
  '/manage/inventory-receipts/$inventoryReceiptId': 'inventory:read',
  '/manage/inventory-receipts/$inventoryReceiptId/update': 'inventory:update',

  '/manage/inventory-requisitions': 'inventory-requisitions:read',
  '/manage/inventory-requisitions/create': 'inventory-requisitions:create',
  '/manage/inventory-requisitions/$requisitionId':
    'inventory-requisitions:read',

  '/manage/iqc': 'iqc:read',
  '/manage/iqc/$iqcId': 'iqc:read',

  '/manage/supplies': 'items:read',
  '/manage/supplies/create': 'items:create',
  '/manage/supplies/import': 'items:create',
  '/manage/supplies/$supplyId/update': 'items:update',

  '/manage/operations': 'operations:read',
  '/manage/operations/$operationId': 'operations:read',

  '/manage/ncrs': 'ncr:read',
  '/manage/ncrs/create': 'ncr:create',
  '/manage/ncrs/$ncrId': 'ncr:read',

  '/manage/ng-report': 'ncr:read',

  '/manage/oqc': 'oqc:read',
  '/manage/oqc/$oqcId': 'oqc:read',

  '/manage/orders': 'orders:read',
  '/manage/orders/create': 'orders:create',
  '/manage/orders/$orderId': 'orders:read',
  '/manage/orders/$orderId/update': 'orders:update',

  '/manage/outbound-orders': 'outbound:read',
  '/manage/outbound-orders/create': 'outbound:create',
  '/manage/outbound-orders/$outboundOrderId': 'outbound:read',

  '/manage/outsourcing-orders': 'outsourcing:read',
  '/manage/outsourcing-orders/create': 'outsourcing:create',
  '/manage/outsourcing-orders/create-standalone': 'outsourcing:create',
  '/manage/outsourcing-orders/$outsourcingOrderId': 'outsourcing:read',
  '/manage/outsourcing-orders/$outsourcingOrderId/update': 'outsourcing:update',

  '/manage/outsourcing-receipts': 'outsourcing:read',
  '/manage/outsourcing-receipts/create': 'outsourcing:create',
  '/manage/outsourcing-receipts/$outsourcingReceiptId': 'outsourcing:read',

  '/manage/payment-requests': 'purchasing:read',
  '/manage/payment-requests/create': 'purchasing:create',
  '/manage/payment-requests/$paymentRequestId': 'purchasing:read',

  '/manage/production-execution': 'production-execution:read',
  '/manage/production-execution/$productionJobId': 'production-execution:read',

  '/manage/production-jobs': 'production:read',
  '/manage/production-jobs/$productionJobId': 'production:read',

  '/manage/production-orders': 'production:read',
  '/manage/production-orders/$productionOrderId': 'production:read',

  '/manage/products': 'items:read',
  '/manage/products/create': 'items:create',
  '/manage/products/$productId': 'items:read',

  '/manage/purchase-ledger': 'purchasing:read',

  '/manage/purchase-orders': 'purchasing:read',
  '/manage/purchase-orders/$purchaseOrderId': 'purchasing:read',

  '/manage/purchase-quotations': 'purchasing:read',
  '/manage/purchase-quotations/create': 'purchasing:create',
  '/manage/purchase-quotations/$purchaseQuotationId': 'purchasing:read',
  '/manage/purchase-quotations/$purchaseQuotationId/update':
    'purchasing:update',

  '/manage/purchase-requests': 'purchase-requests:read',
  '/manage/purchase-requests/create': 'purchase-requests:create',
  '/manage/purchase-requests/$purchaseRequestId': 'purchase-requests:read',

  '/manage/roles': 'roles:read',
  '/manage/roles/create': 'roles:create',
  '/manage/roles/$roleId/update': 'roles:update',

  '/manage/supplier-returns': 'inventory:read',
  '/manage/supplier-returns/$supplierReturnId': 'inventory:read',

  '/manage/suppliers': 'suppliers:read',
  '/manage/suppliers/create': 'suppliers:create',
  '/manage/suppliers/$supplierId': 'suppliers:read',
  '/manage/suppliers/$supplierId/update': 'suppliers:update',

  '/manage/units': 'items:read',
  '/manage/settings': null,
  '/manage/settings/units': 'items:read',
  '/manage/settings/item-categories': 'items:read',
  '/manage/settings/operations': 'operations:read',

  '/manage/users': 'users:update',
  '/manage/users/create': 'users:create',
  '/manage/users/$userId/update': 'users:update',
};

const routePermissionsByPath: Readonly<
  Record<string, PermissionCode | null | undefined>
> = routePermissions;

export function requiredPermissionForPath(
  path: MatchedRoutePath,
): PermissionCode | null {
  return routePermissionsByPath[path] ?? null;
}

export function canAccessRoute(
  path: ManageRoutePath,
  permissions: string[],
): boolean {
  if (path === '/manage') {
    return hasPermission(permissions, 'reports:read');
  }
  if (path === '/manage/settings') {
    return (
      hasPermission(permissions, 'items:read') ||
      hasPermission(permissions, 'operations:read')
    );
  }
  const required = requiredPermissionForPath(path);
  return required === null || hasPermission(permissions, required);
}

export function firstReadableRoute(permissions: string[]): string | null {
  const found = Object.entries(routePermissions).find(
    ([path, required]) =>
      required?.endsWith(':read') &&
      !path.includes('$') &&
      hasPermission(permissions, required),
  );
  return found ? found[0] : null;
}
