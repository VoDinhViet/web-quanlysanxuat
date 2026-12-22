import type { FileResource } from '@/lib/types/file.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { StockQualityStatus } from '@/lib/types/stock-quality.type';
import type { UnitRef } from '@/lib/types/unit.type';

// Shares the backend's `InventoryDocumentStatus` enum at the DB/DTO level with
// inventory-receipts, but the issues controller has no `confirm` step — an issue only ever
// goes DRAFT → POSTED (via `post`) or → CANCELLED (via `cancel`, from either state). The
// PENDING_RECEIPT/PENDING_IQC transitional states are receipt-only and never appear here,
// so only the 3 reachable values are modeled — keeps the status badge/label `Record`
// exhaustive and meaningful instead of carrying two dead cases.
export const InventoryIssueStatus = {
  DRAFT: 'DRAFT',
  POSTED: 'POSTED',
  CANCELLED: 'CANCELLED',
} as const;

export type InventoryIssueStatus =
  (typeof InventoryIssueStatus)[keyof typeof InventoryIssueStatus];

export const inventoryIssueStatusLabels: Record<InventoryIssueStatus, string> =
  {
    [InventoryIssueStatus.DRAFT]: 'Nháp',
    [InventoryIssueStatus.POSTED]: 'Đã xuất kho',
    [InventoryIssueStatus.CANCELLED]: 'Đã huỷ',
  };

export const inventoryIssueStatusDescriptions: Record<
  InventoryIssueStatus,
  string
> = {
  [InventoryIssueStatus.DRAFT]: 'Phiếu đang soạn, chưa đụng tồn kho.',
  [InventoryIssueStatus.POSTED]:
    'Đã ghi sổ, tồn kho đã cập nhật — phiếu bất biến từ đây.',
  [InventoryIssueStatus.CANCELLED]: 'Phiếu đã bị huỷ.',
};

export const InventoryIssueType = {
  PRODUCTION: 'PRODUCTION',
  SALES: 'SALES',
  RETURN: 'RETURN',
} as const;

export type InventoryIssueType =
  (typeof InventoryIssueType)[keyof typeof InventoryIssueType];

export const inventoryIssueTypeLabels: Record<InventoryIssueType, string> = {
  [InventoryIssueType.PRODUCTION]: 'Sản xuất',
  [InventoryIssueType.SALES]: 'Bán hàng',
  [InventoryIssueType.RETURN]: 'Trả hàng',
};

/** Mirrors the backend's `UserRefRes` as nested on an issue row — declared locally
 *  rather than imported from `inventory-receipt.type.ts`, same idiom as
 *  `InventoryReceiptUserRef`: each domain owns its own ref shape even where it
 *  coincides with another domain's. */
export type InventoryIssueUserRef = {
  id: string;
  code: string;
  fullName: string;
};

/** Mirrors the backend's `ProductionOrderRefRes` as nested on an issue row. `code` is
 *  nullable even when the object itself is present — null until the LSX is `APPROVED`,
 *  same as `InventoryReceiptProductionOrderRef`. */
export type InventoryIssueProductionOrderRef = {
  id: string;
  code: string | null;
};

/** Mirrors the backend's `ProductionJobRefRes` as nested on an issue row. */
export type InventoryIssueProductionJobRef = {
  id: string;
  code: string | null;
};

/** Mirrors the backend's `DepartmentRes` as nested on an issue row. */
export type InventoryIssueDepartmentRef = {
  id: string;
  code: string;
  name: string;
};

/** Mirrors the backend's `InventoryIssueItemRes` — the line shape on both the list
 *  (`GET /inventory-issues`) and detail (`GET /inventory-issues/:id`) rows; unlike
 *  receipts, issues don't split list/detail line shapes since there's no PO-derived
 *  extra data on an issue line. */
export type InventoryIssueItem = {
  id: string;
  item: ItemRef;
  unit: UnitRef;
  quantity: number;
  qualityStatus: StockQualityStatus;
  orderItemId: string | null;
  note: string | null;
};

/** Mirrors the backend's `PageInventoryIssueRes` (`GET /inventory-issues`) — the list
 *  row shape. */
/** Mirrors the backend's `InventoryRequisitionRefRes` — phiếu lãnh sinh ra phiếu xuất này. */
export type InventoryIssueRequisitionRef = {
  id: string;
  code: string;
};

/** Mirrors the backend's `OutboundOrderBusinessPartnerRefRes` — DO sinh ra phiếu xuất SALES này, kèm
 *  khách hàng để cột "DO / Khách hàng" hiển thị không phải gọi thêm. */
export type InventoryIssueOutboundOrderRef = {
  id: string;
  code: string;
  partner: { id: string; code: string; name: string };
};

export type InventoryIssue = {
  id: string;
  code: string;
  issueType: InventoryIssueType;
  status: InventoryIssueStatus;
  issueDate: string;
  requisition: InventoryIssueRequisitionRef | null;
  outboundOrder: InventoryIssueOutboundOrderRef | null;
  productionOrder: InventoryIssueProductionOrderRef | null;
  productionJob: InventoryIssueProductionJobRef | null;
  department: InventoryIssueDepartmentRef | null;
  requesterBy: InventoryIssueUserRef | null;
  note: string | null;
  // Cột "PO / Lý do" của danh sách, BE tính theo phiếu lãnh: lãnh từ LSX → số PO khách, lãnh
  // khác → lý do lãnh, không có phiếu lãnh → ghi chú phiếu.
  poOrReason: string | null;
  items: InventoryIssueItem[];
  posterBy: InventoryIssueUserRef | null;
  postedAt: string | null;
  creatorBy: InventoryIssueUserRef | null;
  createdAt: string;
  updatedAt: string;
};

/** Mirrors the backend's `InventoryIssueRes` (`GET /inventory-issues/:id`) — the list row plus
 *  the evidence recorded when the issue was posted (`postNote`, `files`; empty until POSTED). */
export type InventoryIssueDetail = InventoryIssue & {
  postNote: string | null;
  files: FileResource[];
};
