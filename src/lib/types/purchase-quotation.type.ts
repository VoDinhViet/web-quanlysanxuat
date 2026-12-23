import type { FileResource } from '@/lib/types/file.type';
import type { Currency } from '@/lib/types/order.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';

export const PurchaseQuotationStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
} as const;

export type PurchaseQuotationStatus =
  (typeof PurchaseQuotationStatus)[keyof typeof PurchaseQuotationStatus];

export const purchaseQuotationStatusLabels: Record<
  PurchaseQuotationStatus,
  string
> = {
  [PurchaseQuotationStatus.DRAFT]: 'Nháp',
  [PurchaseQuotationStatus.PENDING_APPROVAL]: 'Chờ duyệt',
  [PurchaseQuotationStatus.APPROVED]: 'Đã duyệt',
  [PurchaseQuotationStatus.REJECTED]: 'Không duyệt',
  [PurchaseQuotationStatus.CANCELLED]: 'Đã hủy',
};

export const purchaseQuotationStatusDescriptions: Record<
  PurchaseQuotationStatus,
  string
> = {
  [PurchaseQuotationStatus.DRAFT]: 'Đang soạn, chưa gửi duyệt',
  [PurchaseQuotationStatus.PENDING_APPROVAL]:
    'Đã gửi, chờ duyệt chọn NCC thắng thầu',
  [PurchaseQuotationStatus.APPROVED]:
    'Đã duyệt, đã tạo đơn đặt hàng nháp cho NCC thắng thầu',
  [PurchaseQuotationStatus.REJECTED]:
    'Báo giá bị từ chối khi chờ duyệt, sửa hoặc gửi duyệt lại được',
  [PurchaseQuotationStatus.CANCELLED]: 'Báo giá đã duyệt nhưng bị hủy',
};

export type PurchaseQuotationUserRef = {
  id: string;
  code: string;
  fullName: string;
};

export type PurchaseQuotationItemSupplierLastPurchase = {
  unitPrice: number;
  currency: Currency;
  orderDate: string;
};

export type PurchaseQuotationLastPurchase =
  PurchaseQuotationItemSupplierLastPurchase & {
    itemId: string;
    supplier: SupplierRef;
  };

export type PurchaseQuotationItemSupplierDetail = {
  id: string;
  supplier: SupplierRef;
  unitPrice: number | null;
  currency: Currency;
  quotationUnit: string | null;
  quotationQuantity: number | null;
  leadTimeDays: number | null;
  note: string | null;
  lastPurchase: PurchaseQuotationItemSupplierLastPurchase | null;
  selectorBy: PurchaseQuotationUserRef | null;
  selectedAt: string | null;
  files?: FileResource[];
};

export type PurchaseQuotationItemAllocationDetail = {
  id: string;
  quantity: number;
  quantityAdjustmentReason: string | null;
  purchaseRequest: { id: string; code: string };
  purchaseRequestItem: {
    id: string;
    quantity: number;
    note?: string | null;
  };
};

export type PurchaseQuotationItemDetail = {
  id: string;
  item: {
    id: string;
    code: string;
    name: string;
    unit: UnitRef;
    image?: FileResource | null;
  };
  image?: FileResource | null;
  quantity: number;
  allocations: PurchaseQuotationItemAllocationDetail[];
  suppliers: PurchaseQuotationItemSupplierDetail[];
};

export type PurchaseQuotationSupplierSelection = Record<string, string>;

export type PurchaseQuotationDetail = {
  id: string;
  code: string;
  status: PurchaseQuotationStatus;
  note: string | null;
  exchangeRate: number | null;
  items?: PurchaseQuotationItemDetail[];
  senderBy: PurchaseQuotationUserRef | null;
  sentAt: string | null;
  approverBy: PurchaseQuotationUserRef | null;
  approvedAt: string | null;
  cancellerBy: PurchaseQuotationUserRef | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  creatorBy: PurchaseQuotationUserRef | null;
  createdAt: string;
  updatedAt: string;
};

export type PurchaseQuotationRow = {
  id: string;
  code: string;
  status: PurchaseQuotationStatus;
  note: string | null;
  itemCount: number;
  creatorBy: PurchaseQuotationUserRef | null;
  sentAt: string | null;
  approverBy: PurchaseQuotationUserRef | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
};
