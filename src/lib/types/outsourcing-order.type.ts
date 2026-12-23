import type { FileResource } from '@/lib/types/file.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';
import type { UserRef } from '@/lib/types/user.type';

export const OutsourcingOrderStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  SENT: 'SENT',
  PARTIAL: 'PARTIAL',
  WAITING_QC: 'WAITING_QC',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type OutsourcingOrderStatus =
  (typeof OutsourcingOrderStatus)[keyof typeof OutsourcingOrderStatus];

export const outsourcingOrderStatusLabels: Record<
  OutsourcingOrderStatus,
  string
> = {
  [OutsourcingOrderStatus.DRAFT]: 'Nháp',
  [OutsourcingOrderStatus.PENDING_APPROVAL]: 'Chờ duyệt',
  [OutsourcingOrderStatus.APPROVED]: 'Đã duyệt',
  [OutsourcingOrderStatus.REJECTED]: 'Bị từ chối',
  [OutsourcingOrderStatus.SENT]: 'Đang gia công',
  [OutsourcingOrderStatus.PARTIAL]: 'Về 1 phần',
  [OutsourcingOrderStatus.WAITING_QC]: 'Chờ QC',
  [OutsourcingOrderStatus.COMPLETED]: 'Hoàn thành',
  [OutsourcingOrderStatus.CANCELLED]: 'Đã hủy',
};

export const OutsourcingOrderOrigin = {
  FROM_JOB: 'FROM_JOB',
  MANUAL: 'MANUAL',
} as const;

export type OutsourcingOrderOrigin =
  (typeof OutsourcingOrderOrigin)[keyof typeof OutsourcingOrderOrigin];

export function canUpdateOutsourcingOrder(
  status: OutsourcingOrderStatus,
): boolean {
  return (
    status === OutsourcingOrderStatus.DRAFT ||
    status === OutsourcingOrderStatus.REJECTED
  );
}

export const outsourcingOrderStatusDescriptions: Record<
  OutsourcingOrderStatus,
  string
> = {
  [OutsourcingOrderStatus.DRAFT]: 'Đang soạn, chưa gửi duyệt',
  [OutsourcingOrderStatus.PENDING_APPROVAL]: 'Đã gửi duyệt, chờ người có quyền',
  [OutsourcingOrderStatus.APPROVED]:
    'Đã duyệt, chờ xác nhận xuất gia công (hàng chưa rời xưởng)',
  [OutsourcingOrderStatus.REJECTED]:
    'Bị từ chối kèm lý do, sửa rồi gửi duyệt lại',
  [OutsourcingOrderStatus.SENT]: 'Đã xuất đi, chưa nhận được dòng nào',
  [OutsourcingOrderStatus.PARTIAL]: 'Đã nhận một phần, còn dòng chưa đủ',
  [OutsourcingOrderStatus.WAITING_QC]: 'Đã nhận đủ, còn IQC chưa xong',
  [OutsourcingOrderStatus.COMPLETED]:
    'Đã nhận đủ, IQC đã xong (hoặc không cần IQC)',
  [OutsourcingOrderStatus.CANCELLED]: 'Phiếu đã bị hủy',
};

export type OutsourcingOrder = {
  id: string;
  code: string;
  supplier: SupplierRef;
  sendDate: string;
  expectedReturnDate: string | null;
  origin: OutsourcingOrderOrigin;
  status: OutsourcingOrderStatus;
  note: string | null;
  creatorBy: UserRef | null;
  totalQuantity: number;
  receivedQuantity: number;
  remainingQuantity: number;
  createdAt: string;
  updatedAt: string;
};

export type OutsourcingOrderItem = {
  id: string;
  productionJobOperationId: string | null;
  productionJobBomItemId: string | null;
  operationId: string | null;
  itemCode: string;
  itemName: string;
  item: { id: string; code: string; name: string } | null;
  unit: UnitRef | null;
  image: FileResource | null;
  productionJob: { id: string; code: string } | null;
  operationCode: string;
  operationName: string;
  quantity: number;
  receivedQuantity: number;
  plannedQuantity: number | null;
  sentByOtherOrdersQuantity: number;
  weight: number | null;
  area: number | null;
  note: string | null;
};

export type OutsourcingOrderDetail = {
  id: string;
  code: string;
  supplier: SupplierRef;
  sendDate: string;
  expectedReturnDate: string | null;
  origin: OutsourcingOrderOrigin;
  status: OutsourcingOrderStatus;
  totalQuantity: number;
  receivedQuantity: number;
  remainingQuantity: number;
  hasActiveReceipts: boolean;
  note: string | null;
  creatorBy: UserRef | null;
  posterBy: UserRef | null;
  postedAt: string | null;
  submittedAt: string | null;
  approverBy: UserRef | null;
  approvedAt: string | null;
  rejecterBy: UserRef | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OutsourceableOperation = {
  productionJobOperationId: string;
  productionJobBomItemId: string;
  itemId: string | null;
  job: { id: string; code: string };
  bomItem: { code: string; name: string };
  operation: {
    operationId: string | null;
    code: string;
    name: string;
  };
  unit: UnitRef | null;
  image: FileResource | null;
  plannedQuantity: number;
  sentQuantity: number;
  remainingQuantity: number;
};
