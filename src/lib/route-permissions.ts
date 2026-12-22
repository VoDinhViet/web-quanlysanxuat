import type { MakeRouteMatchUnion } from '@tanstack/react-router';

import { hasPermission } from '@/lib/permissions';
import type { PermissionCode } from '@/lib/types/permission.type';
import type { FileRouteTypes } from '@/routeTree.gen';

/**
 * Every `/manage` route, with `$param` placeholders exactly as a route match reports them.
 * A route split into its own layout route + data-owning child (see `architecture.md`'s
 * "Layer boundaries") produces an extra index-route fullPath ending in "/" — the same page,
 * same permission as its layout's own entry below, so it's excluded here rather than needing
 * a near-duplicate key per split route.
 */
export type ManageRoutePath = Exclude<
  Extract<FileRouteTypes['fullPaths'], `/manage${string}`>,
  `${string}/`
>;

/** The `fullPath` of any matched route — spans the whole tree, including the root's `""`. */
type MatchedRoutePath = MakeRouteMatchUnion['fullPath'];

/**
 * The single source of truth for who may open which page. `Record` (not `Partial`) makes
 * this exhaustive by construction: adding a `/manage/*` route fails `pnpm typecheck` until
 * its access is declared here. `null` means any signed-in user.
 *
 * Read once, in the `(authed)` layout's `beforeLoad`, against the full destination match
 * array (verified against `@tanstack/router-core@1.171.18`: a parent route's `beforeLoad`
 * receives every child match about to render, not just its own) — see `guard.ts`'s
 * `requireRoutePermissions`. No page under `(authed)` needs its own guard.
 *
 * `/manage` MUST stay `null` — it is the redirect target for a denied route, so gating it
 * would bounce an unauthorized user in a loop.
 */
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
  // Guarded on `inventory:read`, not a write permission: a read-only viewer should reach this
  // screen. It has no write actions of its own — editing stays on the Products feature.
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
  // Guarded on `orders:read`, not `orders:update`: a read-only viewer should reach this
  // screen. The write action gates itself (`RoutePermissionGate route="/manage/orders/$orderId/update"`).
  '/manage/orders/$orderId': 'orders:read',
  '/manage/orders/$orderId/update': 'orders:update',

  '/manage/outbound-orders': 'outbound:read',
  '/manage/outbound-orders/create': 'outbound:create',
  // No separate `/update` route (BUG-090) — sửa là edit-inline trên chính trang chi tiết
  // (`?mode=edit`), gate bằng PermissionGate quanh nút "Sửa" chứ không phải route riêng.
  '/manage/outbound-orders/$outboundOrderId': 'outbound:read',

  // The list route had no guard at all before this map — the only one missed. Its create/
  // detail siblings already require `outsourcing:*`; this closes that gap.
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
  // Guarded on `items:read`, not `items:update`: a read-only viewer should reach this
  // screen. The write actions gate themselves with PermissionGate.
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

  // Units has no `units:*` permission of its own — it reuses `items:*`, matching the
  // backend's route guards (`items:create`/`items:update`; there is no `items:delete`, so
  // delete is also gated on `items:update`). Create/update aren't routes — they're dialogs
  // opened from this list page — so they gate themselves with `PermissionGate` instead of
  // an entry here (see UnitsPage.tsx/UnitsTableColumns.tsx).
  '/manage/units': 'items:read',
  // Settings layout route is open to any user with permission to at least one sub-page.
  // Child routes gate themselves with items:read / operations:read.
  '/manage/settings': null,
  '/manage/settings/units': 'items:read',
  '/manage/settings/item-categories': 'items:read',
  '/manage/settings/operations': 'operations:read',

  // No `users:read` exists in the backend catalogue — reading the staff list is gated on
  // `users:update`, matching the backend's own guard.
  '/manage/users': 'users:update',
  '/manage/users/create': 'users:create',
  '/manage/users/$userId/update': 'users:update',
};

/**
 * Widened view of `routePermissions`. `match.fullPath` spans every route in the tree
 * (including the root's `""`), so it can't index the exhaustive map above directly. A
 * mapped type carries an implicit index signature, so this assignment needs no cast.
 */
const routePermissionsByPath: Readonly<
  Record<string, PermissionCode | null | undefined>
> = routePermissions;

/**
 * The permission a matched route requires, or `null` when any signed-in user may open it.
 * Takes a route `fullPath` (with `$param` placeholders) — not a resolved `location.pathname`,
 * which would never match a param segment and silently allow.
 */
export function requiredPermissionForPath(
  path: MatchedRoutePath,
): PermissionCode | null {
  return routePermissionsByPath[path] ?? null;
}

/**
 * Cho biết người dùng với danh sách quyền `permissions` có được phép truy cập `path` hay không.
 */
export function canAccessRoute(
  path: ManageRoutePath,
  permissions: string[],
): boolean {
  // `/manage` stays open to everyone in `routePermissions` (redirect target), but its
  // dashboard content is reports — so the sidebar entry follows `reports:read`.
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

/**
 * First list page (in `routePermissions` order) the user may read — where a user without
 * dashboard access lands instead. `$param` routes and non-`:read` entries are skipped, so it
 * only ever picks a plain list route. `null` when the user can read nothing.
 */
export function firstReadableRoute(permissions: string[]): string | null {
  const found = Object.entries(routePermissions).find(
    ([path, required]) =>
      required?.endsWith(':read') &&
      !path.includes('$') &&
      hasPermission(permissions, required),
  );
  return found ? found[0] : null;
}
