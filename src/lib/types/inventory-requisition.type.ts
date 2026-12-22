import type { FileResource } from '@/lib/types/file.type';
import type { ProductionJobOperation } from '@/lib/types/production-job.type';
// Lifecycle (be-quanlysanxuat/docs/workflows/inventory-requisition.md):
// DRAFT --send--> PENDING_APPROVAL --approve--> APPROVED --(kho post PXK)--> ISSUED (điểm cuối)
//                        |
//                        +--reject--> REJECTED --send--> PENDING_APPROVAL (hoặc cancel)
// approve tự sinh 1 phiếu xuất kho (Nháp, module inventory-issues) — không còn hành động "issue"
// riêng ở đây; APPROVED chỉ còn đổi trạng thái theo đúng phiếu xuất kho đó: kho post → ISSUED,
// kho cancel PXK → CANCELLED. Mọi trạng thái trừ ISSUED/CANCELLED đều hủy được (cancel) — hủy từ
// APPROVED hủy kèm luôn phiếu xuất kho (Nháp) đi cùng.
export const InventoryRequisitionStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  ISSUED: 'ISSUED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
} as const;

export type InventoryRequisitionStatus =
  (typeof InventoryRequisitionStatus)[keyof typeof InventoryRequisitionStatus];

export const inventoryRequisitionStatusLabels: Record<
  InventoryRequisitionStatus,
  string
> = {
  [InventoryRequisitionStatus.DRAFT]: 'Nháp',
  [InventoryRequisitionStatus.PENDING_APPROVAL]: 'Chờ duyệt',
  [InventoryRequisitionStatus.APPROVED]: 'Đã duyệt',
  [InventoryRequisitionStatus.ISSUED]: 'Đã xuất',
  [InventoryRequisitionStatus.REJECTED]: 'Từ chối',
  [InventoryRequisitionStatus.CANCELLED]: 'Đã hủy',
};

export const inventoryRequisitionStatusDescriptions: Record<
  InventoryRequisitionStatus,
  string
> = {
  [InventoryRequisitionStatus.DRAFT]: 'Phiếu đang soạn, chưa gửi duyệt.',
  [InventoryRequisitionStatus.PENDING_APPROVAL]:
    'Phiếu chờ người có thẩm quyền duyệt.',
  [InventoryRequisitionStatus.APPROVED]:
    'Phiếu đã được duyệt, đã tự sinh phiếu xuất kho — chờ kho xác nhận xuất.',
  [InventoryRequisitionStatus.ISSUED]: 'Phiếu đã xuất kho, tồn kho đã trừ.',
  [InventoryRequisitionStatus.REJECTED]:
    'Phiếu bị từ chối, có thể gửi duyệt lại hoặc hủy.',
  [InventoryRequisitionStatus.CANCELLED]: 'Phiếu đã bị hủy trước khi xuất.',
};

export const InventoryRequisitionType = {
  PRODUCTION: 'PRODUCTION',
  OTHER: 'OTHER',
} as const;

export type InventoryRequisitionType =
  (typeof InventoryRequisitionType)[keyof typeof InventoryRequisitionType];

/** Mirrors the backend's `DepartmentRes` as nested on a requisition row. */
export type InventoryRequisitionDepartmentRef = {
  id: string;
  code: string;
  name: string;
};

/** Mirrors the backend's `ProductionJobRefRes` as nested on a requisition row. */
export type InventoryRequisitionJobRef = {
  id: string;
  code: string;
};

/** Mirrors the backend's job operation ref on a requisition: the step it issues supplies for. */
export type InventoryRequisitionJobOperationRef = Pick<
  ProductionJobOperation,
  'id' | 'code' | 'name' | 'sortOrder'
>;

/** Mirrors the backend's `OrderRefRes` as nested on `productionOrder`. */
export type InventoryRequisitionOrderRef = {
  id: string;
  // Mã đơn hàng nội bộ (SO).
  code: string;
  // Số PO của khách hàng — giá trị hiển thị ở "PO / Lý do"; null khi đơn chưa nhập PO.
  buyerPoNo: string | null;
};

/** Mirrors the backend's `RequisitionProductionOrderRes` — `code` is the LSX code, null
 *  until the LSX is `APPROVED`; `order.buyerPoNo` is the buyer PO shown in the "PO / Lý do" column. */
export type InventoryRequisitionProductionOrderRef = {
  id: string;
  code: string | null;
  order: InventoryRequisitionOrderRef;
};

/** Mirrors the backend's `UserRefRes` as nested on a requisition row. */
export type InventoryRequisitionUserRef = {
  id: string;
  code: string;
  fullName: string;
};

/** Mirrors the backend's `PageInventoryRequisitionRes` (`GET /inventory-requisitions`) —
 *  the list row shape. */
export type InventoryRequisition = {
  id: string;
  code: string;
  requisitionDate: string;
  type: InventoryRequisitionType;
  status: InventoryRequisitionStatus;
  department: InventoryRequisitionDepartmentRef | null;
  // LSX liên quan — productionOrder.order.buyerPoNo là số PO hiển thị ở cột "PO / Lý do".
  productionOrder: InventoryRequisitionProductionOrderRef | null;
  productionJob: InventoryRequisitionJobRef | null;
  // null: the requisition is for the whole job.
  productionJobOperation: InventoryRequisitionJobOperationRef | null;
  // Lý do lãnh — chỉ có ý nghĩa khi type = OTHER.
  reason: string | null;
  creatorBy: InventoryRequisitionUserRef | null;
  createdAt: string;
};

/** Mirrors the backend's `ItemRefRes` as nested on `InventoryRequisitionItemRef.unit`. */
export type InventoryRequisitionItemUnitRef = {
  id: string;
  code: string;
  name: string;
};

/** Mirrors the backend's `ItemRefRes` of a requisition line (`unit`/`image` are sibling fields). */
export type InventoryRequisitionItemRef = {
  id: string;
  code: string;
  name: string;
};

/** Mirrors the backend's `InventoryRequisitionItemRes` — one line of a requisition's detail.
 *  `bomQuantity`/`issuedQuantity` are null when the requisition isn't tied to a Job (`type =
 *  OTHER`). The "6 numbers" (`onHand`/`reservedQuantity`/`issuableQuantity`/`availableQuantity`
 *  plus `bomQuantity`/`issuedQuantity`) are read-time snapshots, not stored — see
 *  `docs/domains/inventory.md`, mục "Phiếu lãnh vật tư" ở backend. */
export type InventoryRequisitionItem = {
  id: string;
  item: InventoryRequisitionItemRef;
  unit: InventoryRequisitionItemUnitRef;
  image: FileResource | null;
  quantity: number;
  bomQuantity: number | null;
  issuedQuantity: number | null;
  // Approved requisitions the warehouse has not issued yet: already taken off the BOM remainder.
  awaitingIssueQuantity: number | null;
  onHand: number;
  reservedQuantity: number;
  issuableQuantity: number;
  availableQuantity: number;
  note: string | null;
};

/** Mirrors the backend's `RequisitionLineRes` — một dòng trong 2 popup chọn vật tư
 *  (`job-bom-lines` / `issuable-items`). Không có `id` dòng: chưa được lưu, key theo `item.id`.
 *  `bomQuantity`/`issuedQuantity`/`suggestedQuantity` luôn null ở `issuable-items` (không có Job
 *  để tính). Khác `InventoryRequisitionItem` (dòng đã lưu của một phiếu) ở chỗ có
 *  `suggestedQuantity` nhưng chưa có `id`/`quantity`/`note`. */
export type InventoryRequisitionLine = {
  item: InventoryRequisitionItemRef;
  unit: InventoryRequisitionItemUnitRef;
  image: FileResource | null;
  bomQuantity: number | null;
  issuedQuantity: number | null;
  // Approved requisitions the warehouse has not issued yet: already taken off the BOM remainder.
  awaitingIssueQuantity: number | null;
  onHand: number;
  reservedQuantity: number;
  issuableQuantity: number;
  availableQuantity: number;
  // Exploded norm of the supply at the step being filtered; null without a step filter.
  operationQuantity: number | null;
  suggestedQuantity: number | null;
  remainingBom: number | null;
  isFullyIssued: boolean;
};

/** Mirrors the backend's `InventoryIssueRefRes` — the phiếu xuất kho auto-generated the
 *  moment a requisition is approved (`DRAFT`, kho `post` sau đó mới trừ tồn). Shown as plain
 *  text on `InventoryRequisitionInfoCard`; `InventoryRequisitionDetailActions` also links out to
 *  `/manage/inventory-issues` filtered by this `code` — no detail route for `inventory-issues`
 *  on the frontend yet, so that's a list filter, not a link to one document. */
export type InventoryRequisitionIssueRef = {
  id: string;
  code: string;
};

/** Mirrors the backend's `InventoryRequisitionRes` (`GET /inventory-requisitions/:id`) —
 *  adds the full approval audit trail + line items over `InventoryRequisition`. Each
 *  `<verb>erBy`/`<verb>edAt` pair is set once, the first time that step happens — a REJECTED →
 *  resent phiếu keeps its stale `senderBy`/`sentAt` from the first send until sent again, same
 *  idiom as every other approval-flow detail type in this repo. */
export type InventoryRequisitionDetail = InventoryRequisition & {
  note: string | null;
  inventoryIssue: InventoryRequisitionIssueRef | null;
  senderBy: InventoryRequisitionUserRef | null;
  sentAt: string | null;
  approverBy: InventoryRequisitionUserRef | null;
  approvedAt: string | null;
  rejecterBy: InventoryRequisitionUserRef | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  issuerBy: InventoryRequisitionUserRef | null;
  issuedAt: string | null;
  items: InventoryRequisitionItem[];
  updatedAt: string;
};
