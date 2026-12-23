import type { DepartmentRef } from '@/lib/types/department.type';
import type { FileResource } from '@/lib/types/file.type';
import type { UnitRef } from '@/lib/types/unit.type';

export const PurchaseRequestStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;

export type PurchaseRequestStatus =
  (typeof PurchaseRequestStatus)[keyof typeof PurchaseRequestStatus];

export const purchaseRequestStatusLabels: Record<
  PurchaseRequestStatus,
  string
> = {
  [PurchaseRequestStatus.DRAFT]: 'Nháp',
  [PurchaseRequestStatus.PENDING_APPROVAL]: 'Chờ duyệt',
  [PurchaseRequestStatus.APPROVED]: 'Đã duyệt',
  [PurchaseRequestStatus.REJECTED]: 'Từ chối',
};

export const PurchaseRequestArchiveState = {
  ACTIVE: 'ACTIVE',
  ARCHIVABLE: 'ARCHIVABLE',
  ARCHIVED: 'ARCHIVED',
} as const;

export type PurchaseRequestArchiveState =
  (typeof PurchaseRequestArchiveState)[keyof typeof PurchaseRequestArchiveState];

export const purchaseRequestArchiveStateLabels: Record<
  PurchaseRequestArchiveState,
  string
> = {
  [PurchaseRequestArchiveState.ACTIVE]: 'Đang dùng',
  [PurchaseRequestArchiveState.ARCHIVABLE]: 'Đủ điều kiện lưu trữ',
  [PurchaseRequestArchiveState.ARCHIVED]: 'Đã lưu trữ',
};

export type PurchaseRequestBlockingDocument = {
  type: 'QUOTATION' | 'PURCHASE_ORDER';
  id: string;
  code: string;
};

export type PurchaseRequestUserRef = {
  id: string;
  code: string;
  fullName: string;
};

export type PurchaseRequestProductionOrderRef = {
  id: string;
  code: string | null;
  buyerPoNo: string | null;
};

export type PurchaseRequestRef = Pick<PurchaseRequest, 'id' | 'code'>;

export type PurchaseRequest = {
  id: string;
  code: string;
  neededDate: string;
  status: PurchaseRequestStatus;
  note: string | null;
  createdAt: string;
  department: DepartmentRef;
  requesterBy: PurchaseRequestUserRef | null;
  senderBy: PurchaseRequestUserRef | null;
  sentAt: string | null;
  approverBy: PurchaseRequestUserRef | null;
  approvedAt: string | null;
  rejecterBy: PurchaseRequestUserRef | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  archivedAt: string | null;
  productionOrder: PurchaseRequestProductionOrderRef | null;
};

export type PurchaseRequestProductionJobRef = {
  id: string;
  code: string;
};

export type PurchaseRequestItemRef = {
  id: string;
  code: string;
  name: string;
  unit: UnitRef;
  image: FileResource | null;
};

export type PurchaseRequestItem = {
  id: string;
  item: PurchaseRequestItemRef;
  quantity: number;
  onHand: number;
  bomDemand: number;
  available: number;
  fromStock: number;
  note: string | null;
  cancelledAt?: string | null;
  requiresPurchase?: boolean;
};

export type PurchaseRequestDetail = {
  id: string;
  code: string;
  neededDate: string;
  status: PurchaseRequestStatus;
  note: string | null;
  createdAt: string;
  department: DepartmentRef;
  requesterBy: PurchaseRequestUserRef | null;
  senderBy: PurchaseRequestUserRef | null;
  sentAt: string | null;
  approverBy: PurchaseRequestUserRef | null;
  approvedAt: string | null;
  rejecterBy: PurchaseRequestUserRef | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  archivedAt: string | null;
  archiverBy: PurchaseRequestUserRef | null;
  archiveReason: string | null;
  canArchive: boolean;
  archiveBlockedBy: PurchaseRequestBlockingDocument[];
  productionOrder: PurchaseRequestProductionOrderRef | null;
  productionJob: PurchaseRequestProductionJobRef | null;
  items: PurchaseRequestItem[];
};
