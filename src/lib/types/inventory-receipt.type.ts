import type { SuppliedByParty } from '@/lib/types/bom-line.type';
import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { Currency } from '@/lib/types/order.type';
import type { StockQualityStatus } from '@/lib/types/stock-quality.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';

// PENDING_RECEIPT/PENDING_IQC/IQC_COMPLETED sit between DRAFT and POSTED — reached via `confirm`
// (InventoryReceiptsController's `POST :id/confirm`), which the purchase-lane wizard calls
// right after create (see CreateInventoryReceiptPurchaseForm.tsx). `requiresIqc` on the
// receipt decides which of the two `confirm` lands on; `post` accepts either (PENDING_IQC only
// once every IQC inspection tied to it is COMPLETED). The backend flips PENDING_IQC to
// IQC_COMPLETED on its own when the last inspection finishes.
export const InventoryReceiptStatus = {
  DRAFT: 'DRAFT',
  PENDING_RECEIPT: 'PENDING_RECEIPT',
  PENDING_IQC: 'PENDING_IQC',
  IQC_COMPLETED: 'IQC_COMPLETED',
  POSTED: 'POSTED',
  CANCELLED: 'CANCELLED',
} as const;

export type InventoryReceiptStatus =
  (typeof InventoryReceiptStatus)[keyof typeof InventoryReceiptStatus];

export const inventoryReceiptStatusLabels: Record<
  InventoryReceiptStatus,
  string
> = {
  [InventoryReceiptStatus.DRAFT]: 'Nháp',
  [InventoryReceiptStatus.PENDING_RECEIPT]: 'Chờ nhập kho',
  [InventoryReceiptStatus.PENDING_IQC]: 'Chờ IQC',
  [InventoryReceiptStatus.IQC_COMPLETED]: 'Đã xong IQC',
  [InventoryReceiptStatus.POSTED]: 'Đã nhập kho',
  [InventoryReceiptStatus.CANCELLED]: 'Đã huỷ',
};

export const inventoryReceiptStatusDescriptions: Record<
  InventoryReceiptStatus,
  string
> = {
  [InventoryReceiptStatus.DRAFT]: 'Phiếu đang soạn, chưa đụng tồn kho.',
  [InventoryReceiptStatus.PENDING_RECEIPT]:
    'Phiếu đã xác nhận, sẵn sàng để nhập kho.',
  [InventoryReceiptStatus.PENDING_IQC]:
    'Phiếu đã xác nhận và đang chờ kiểm tra chất lượng (IQC).',
  [InventoryReceiptStatus.IQC_COMPLETED]:
    'Mọi phiếu IQC đã hoàn tất, sẵn sàng để nhập kho.',
  [InventoryReceiptStatus.POSTED]:
    'Đã ghi sổ, tồn kho đã cập nhật — phiếu bất biến từ đây.',
  [InventoryReceiptStatus.CANCELLED]: 'Phiếu đã bị huỷ.',
};

// Backend rejects a PATCH/DELETE off DRAFT (`inventory_document.error.invalid_status_transition`)
// — used by the update route's loader to bounce away instead of showing a form that can never
// save, same idiom as `canUpdateOrder` in `order.type.ts`.
export function canUpdateInventoryReceipt(
  status: InventoryReceiptStatus,
): boolean {
  return status === InventoryReceiptStatus.DRAFT;
}

// Mirrors the backend's `ReceiptStockKind`: decides which menu a receipt belongs to ("Nhập kho" for
// vật tư, "Nhập kho thành phẩm") and which permission set (`inventory:*` or
// `finished-goods-receipts:*`) reads and changes it.
export const ReceiptStockKind = {
  MATERIAL: 'MATERIAL',
  FINISHED_GOODS: 'FINISHED_GOODS',
} as const;

export type ReceiptStockKind =
  (typeof ReceiptStockKind)[keyof typeof ReceiptStockKind];

export const InventoryReceiptType = {
  PURCHASE: 'PURCHASE',
  PRODUCTION: 'PRODUCTION',
  RETURN: 'RETURN',
  // "Nhập từ khác" — không PO/NCC/khách; bắt buộc `reason`. Kiểm kê thừa KHÔNG nhập ở đây mà ở
  // phiếu Điều chỉnh tồn.
  OTHER: 'OTHER',
} as const;

export type InventoryReceiptType =
  (typeof InventoryReceiptType)[keyof typeof InventoryReceiptType];

export const inventoryReceiptTypeLabels: Record<InventoryReceiptType, string> =
  {
    [InventoryReceiptType.PURCHASE]: 'Nhập mua hàng',
    [InventoryReceiptType.PRODUCTION]: 'Nhập từ sản xuất',
    [InventoryReceiptType.RETURN]: 'Nhập từ khách hàng',
    [InventoryReceiptType.OTHER]: 'Nhập từ khác',
  };

export type InventoryReceiptItemType = 'SUPPLY' | 'FG';

export const inventoryReceiptItemTypeLabels: Record<
  InventoryReceiptItemType,
  string
> = {
  SUPPLY: 'Vật tư',
  FG: 'Thành phẩm',
};

// Loại vật phẩm hợp lệ cho combobox chọn dòng — PURCHASE là nguyên vật liệu mua về (SUPPLY); RETURN là
// vật tư DO khách hàng cung cấp cho gia công (SUPPLY, không phải khách trả lại hàng đã mua — xem
// CreateInventoryReceiptReturnHeaderSection.tsx); chỉ PRODUCTION là thành phẩm (hàng ra từ Job sản
// xuất). Không receiptType nào trộn cả hai loại trên cùng 1 phiếu. Dùng bởi
// UpdateInventoryReceiptManualItemsSection.tsx để
// truyền đúng `type` xuống GET /items/options — không dùng `ItemType` (chỉ FG, item.type.ts)
// vì SUPPLY không nằm trong union đó.
export function resolveInventoryReceiptItemType(
  receiptType: InventoryReceiptType,
): InventoryReceiptItemType {
  return receiptType === InventoryReceiptType.PRODUCTION ? 'FG' : 'SUPPLY';
}

/** Mirrors the backend's `UserRefRes` as nested on a receipt row — declared locally rather
 *  than imported from `user.type.ts`, same idiom as `PurchaseRequestUserRef`/`PurchaseOrderUserRef`:
 *  each domain owns its own ref shape even where it coincides with another domain's. */
export type InventoryReceiptUserRef = {
  id: string;
  code: string;
  fullName: string;
};

/** Mirrors the backend's `PurchaseRequestRefRes` as nested on a receipt row. */
export type InventoryReceiptPurchaseRequestRef = {
  id: string;
  code: string;
};

/** Mirrors the backend's `ProductionOrderRefRes` as nested on a receipt row. `code` is
 *  nullable even when the object itself is present — null until the LSX is `APPROVED`. */
export type InventoryReceiptProductionOrderRef = {
  id: string;
  code: string | null;
};

/** Mirrors the backend's `ProductionJobRefRes` as nested on a receipt row — unlike
 *  `InventoryReceiptProductionOrderRef`, `code` is never null: a Job only exists once its LSX is
 *  `APPROVED` (`docs/domains/production.md`), by which point it already has a code. */
export type InventoryReceiptProductionJobRef = {
  id: string;
  code: string;
};

/** Mirrors the backend's `PurchaseOrderRefRes` as nested on a receipt row. */
export type InventoryReceiptPurchaseOrderRef = {
  id: string;
  code: string;
};

/** Mirrors the backend's `PurchaseOrderItemRefRes` as nested on a receipt line — only present
 *  when the line was picked from a PO (`purchaseOrderItemId` set). */
export type InventoryReceiptPurchaseOrderItemRef = {
  id: string;
  quantity: number;
  vatPercent: number;
};

/** Mirrors the backend's `PageInventoryReceiptItemRes` — the line shape on the **list** row
 *  (`GET /inventory-receipts`). No PO ref, no stock numbers — those only exist on the detail
 *  line shape below (`.claude/rules/api.md` two-layer Page/Detail convention). */
export type InventoryReceiptItem = {
  id: string;
  item: ItemRef & { image: FileResource | null };
  unit: UnitRef;
  quantity: number;
  /** Stock compartment of the line: an OQC ACCEPT lot becomes an OK line and an NG line of one receipt. */
  qualityStatus: StockQualityStatus;
  unitPrice: number | null;
  quotationUnit?: string | null;
  quotationQuantity?: number | null;
  orderedQuotationQuantity?: number | null;
  note: string | null;
};

export type InventoryReceiptItemCorrection = {
  id: string;
  quantityDelta: number;
  quotationQuantityDelta: number | null;
  reason: string;
  createdAt: string;
  createdByName: string | null;
};

/** Mirrors the backend's `InventoryReceiptItemRes` — the line shape on the **detail** route
 *  (`GET /inventory-receipts/:id`). `onHand`/`bomDemand`/`available`/`fromStock` are computed at
 *  read time (`item-stock.query.ts` on the backend), not stored columns. */
export type InventoryReceiptItemDetail = InventoryReceiptItem & {
  purchaseOrderItem: InventoryReceiptPurchaseOrderItemRef | null;
  purchaseOrder: InventoryReceiptPurchaseOrderRef | null;
  // Currency of the source PO; null when the line does not come from a PO.
  currency: Currency | null;
  onHand: number;
  bomDemand: number;
  available: number;
  fromStock: number;
  /** Quantities a correction accepts; only on lines of a posted purchase receipt. */
  correctionRange?: { min: number; max: number };
  /** In a payment request that is pending or paid: no more corrections. */
  isPaymentLocked?: boolean;
  /** Warehouse corrections of the received quantity, oldest first. */
  corrections?: InventoryReceiptItemCorrection[];
  returnedQuantity?: number;
  actualQuantity?: number;
  /** Not yet in a payment request, in the quoted unit when there is one. */
  unbilledQuantity?: number | null;
};

/** Mirrors the backend's `PageInventoryReceiptRes` (`GET /inventory-receipts`) — the list row
 *  shape. Independent from `InventoryReceiptDetail` below, not a subset/superset via `extends`
 *  (same two-layer convention as `purchase-ledger`/`purchase-request` types). */
export type InventoryReceipt = {
  id: string;
  code: string;
  receiptType: InventoryReceiptType;
  stockKind: ReceiptStockKind;
  // Derived by the backend from `receiptType`: RETURN ("Nhập từ khách hàng") is PARTNER.
  suppliedBy: SuppliedByParty;
  status: InventoryReceiptStatus;
  receiptDate: string;
  /** `null` when no line is payable (not posted, not a purchase, fully returned). */
  billingStatus: ReceiptBillingStatus | null;
  supplier: SupplierRef | null;
  partner: BusinessPartnerRef | null;
  purchaseRequest: InventoryReceiptPurchaseRequestRef | null;
  productionOrder: InventoryReceiptProductionOrderRef | null;
  productionJob: InventoryReceiptProductionJobRef | null;
  // PO của các dòng phiếu — một phiếu có thể gộp nhiều PO cùng NCC.
  purchaseOrders: InventoryReceiptPurchaseOrderRef[];
  note: string | null;
  // PO / Lý do nhập — chỉ có khi receiptType = OTHER hoặc RETURN (nhập từ khách hàng).
  reason: string | null;
  // Cột "PO / Lý do": BE tự suy (số PO khách / lý do mua của các đề xuất, PO của LSX, hoặc lý do nhập).
  poOrReason: string | null;
  items: InventoryReceiptItem[];
  posterBy: InventoryReceiptUserRef | null;
  postedAt: string | null;
  creatorBy: InventoryReceiptUserRef | null;
  createdAt: string;
  updatedAt: string;
};

/** Mirrors the backend's `InventoryReceiptRes` (`GET /inventory-receipts/:id`) — the detail
 *  shape, same header fields as `InventoryReceipt` but full line items (`InventoryReceiptItemDetail`). */
export type InventoryReceiptDetail = Omit<InventoryReceipt, 'items'> & {
  items: InventoryReceiptItemDetail[];
  files: FileResource[];
};

export const ReceiptBillingStatus = {
  UNBILLED: 'UNBILLED',
  PARTIALLY_BILLED: 'PARTIALLY_BILLED',
  BILLED: 'BILLED',
  PAID: 'PAID',
} as const;

export type ReceiptBillingStatus =
  (typeof ReceiptBillingStatus)[keyof typeof ReceiptBillingStatus];

export const receiptBillingStatusLabels: Record<ReceiptBillingStatus, string> =
  {
    [ReceiptBillingStatus.UNBILLED]: 'Chưa đề nghị',
    [ReceiptBillingStatus.PARTIALLY_BILLED]: 'Đề nghị một phần',
    [ReceiptBillingStatus.BILLED]: 'Đã đề nghị',
    [ReceiptBillingStatus.PAID]: 'Đã chi',
  };
