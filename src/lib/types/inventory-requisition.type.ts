import type { FileResource } from '@/lib/types/file.type';
import type { ProductionJobOperation } from '@/lib/types/production-job.type';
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

export type InventoryRequisitionDepartmentRef = {
  id: string;
  code: string;
  name: string;
};

export type InventoryRequisitionJobRef = {
  id: string;
  code: string;
};

export type InventoryRequisitionJobOperationRef = Pick<
  ProductionJobOperation,
  'id' | 'code' | 'name' | 'sortOrder'
>;

export type InventoryRequisitionOrderRef = {
  id: string;
  code: string;
  buyerPoNo: string | null;
};

export type InventoryRequisitionProductionOrderRef = {
  id: string;
  code: string | null;
  order: InventoryRequisitionOrderRef;
};

export type InventoryRequisitionUserRef = {
  id: string;
  code: string;
  fullName: string;
};

export type InventoryRequisition = {
  id: string;
  code: string;
  requisitionDate: string;
  type: InventoryRequisitionType;
  status: InventoryRequisitionStatus;
  department: InventoryRequisitionDepartmentRef | null;
  productionOrder: InventoryRequisitionProductionOrderRef | null;
  productionJob: InventoryRequisitionJobRef | null;
  productionJobOperation: InventoryRequisitionJobOperationRef | null;
  reason: string | null;
  creatorBy: InventoryRequisitionUserRef | null;
  createdAt: string;
};

export type InventoryRequisitionItemUnitRef = {
  id: string;
  code: string;
  name: string;
};

export type InventoryRequisitionItemRef = {
  id: string;
  code: string;
  name: string;
};

export type InventoryRequisitionItem = {
  id: string;
  item: InventoryRequisitionItemRef;
  unit: InventoryRequisitionItemUnitRef;
  image: FileResource | null;
  quantity: number;
  bomQuantity: number | null;
  issuedQuantity: number | null;
  awaitingIssueQuantity: number | null;
  onHand: number;
  reservedQuantity: number;
  issuableQuantity: number;
  availableQuantity: number;
  note: string | null;
};

export type InventoryRequisitionLine = {
  item: InventoryRequisitionItemRef;
  unit: InventoryRequisitionItemUnitRef;
  image: FileResource | null;
  bomQuantity: number | null;
  issuedQuantity: number | null;
  awaitingIssueQuantity: number | null;
  onHand: number;
  reservedQuantity: number;
  issuableQuantity: number;
  availableQuantity: number;
  operationQuantity: number | null;
  suggestedQuantity: number | null;
  remainingBom: number | null;
  isFullyIssued: boolean;
};

export type InventoryRequisitionIssueRef = {
  id: string;
  code: string;
};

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
