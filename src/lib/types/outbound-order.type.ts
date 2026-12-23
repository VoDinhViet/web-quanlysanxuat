import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { InventoryIssueStatus } from '@/lib/types/inventory-issue.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { UnitRef } from '@/lib/types/unit.type';
import type { UserRef } from '@/lib/types/user.type';

export const OutboundOrderStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  PENDING_DELIVERY: 'PENDING_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  REJECTED: 'REJECTED',
} as const;

export type OutboundOrderStatus =
  (typeof OutboundOrderStatus)[keyof typeof OutboundOrderStatus];

export const outboundOrderStatusLabels: Record<OutboundOrderStatus, string> = {
  [OutboundOrderStatus.DRAFT]: 'Nháp',
  [OutboundOrderStatus.PENDING_APPROVAL]: 'Chờ duyệt',
  [OutboundOrderStatus.PENDING_DELIVERY]: 'Chờ xuất kho',
  [OutboundOrderStatus.DELIVERED]: 'Đã giao',
  [OutboundOrderStatus.CANCELLED]: 'Đã hủy',
  [OutboundOrderStatus.REJECTED]: 'Bị từ chối',
};

export const OutboundOrderInvoiceStatus = {
  NOT_ISSUED: 'NOT_ISSUED',
  ISSUED: 'ISSUED',
} as const;

export type OutboundOrderInvoiceStatus =
  (typeof OutboundOrderInvoiceStatus)[keyof typeof OutboundOrderInvoiceStatus];

export const outboundOrderInvoiceStatusLabels: Record<
  OutboundOrderInvoiceStatus,
  string
> = {
  [OutboundOrderInvoiceStatus.NOT_ISSUED]: 'Chưa xuất',
  [OutboundOrderInvoiceStatus.ISSUED]: 'Đã xuất',
};

export function canUpdateOutboundOrder(status: OutboundOrderStatus): boolean {
  return status === OutboundOrderStatus.DRAFT;
}

export const FulfillmentType = {
  STANDARD: 'STANDARD',
  EXPRESS: 'EXPRESS',
  PICKUP: 'PICKUP',
} as const;

export type FulfillmentType =
  (typeof FulfillmentType)[keyof typeof FulfillmentType];

export const fulfillmentTypeLabels: Record<FulfillmentType, string> = {
  [FulfillmentType.STANDARD]: 'Giao tận nơi',
  [FulfillmentType.EXPRESS]: 'Giao nhanh',
  [FulfillmentType.PICKUP]: 'Khách tự đến lấy',
};

export type OutboundOrder = {
  id: string;
  code: string;
  partner: BusinessPartnerRef;
  fulfillmentDate: string;
  fulfillmentType: FulfillmentType;
  status: OutboundOrderStatus;
  orderCodes: string[];
  buyerPoNos: string[];
  totalQuantity: number;
  note: string | null;
  invoiceStatus: OutboundOrderInvoiceStatus;
  invoiceNo: string | null;
  invoiceDate: string | null;
  creatorBy: UserRef | null;
  createdAt: string;
  updatedAt: string;
};

export type OutboundOrderStats = {
  total: number;
  pendingApproval: number;
  pendingDelivery: number;
  notInvoiced: number;
};

export type OutboundOrderDetail = {
  id: string;
  code: string;
  partner: BusinessPartnerRef;
  fulfillmentDate: string;
  fulfillmentType: FulfillmentType;
  status: OutboundOrderStatus;
  note: string | null;
  deliveryAddress: string | null;
  receiverName: string | null;
  receiverPhone: string | null;
  vehicle: string | null;
  creatorBy: UserRef | null;
  senderBy: UserRef | null;
  sentAt: string | null;
  approverBy: UserRef | null;
  approvedAt: string | null;
  rejecterBy: UserRef | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  invoiceStatus: OutboundOrderInvoiceStatus;
  invoiceNo: string | null;
  invoiceDate: string | null;
  invoicerBy: UserRef | null;
  invoicedAt: string | null;
  inventoryIssue: {
    id: string;
    code: string;
    status: InventoryIssueStatus;
  } | null;
  blockedReason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OutboundOrderItem = {
  id: string;
  order: { id: string; code: string; buyerPoNo: string | null };
  orderItemId: string;
  productionJob: { id: string; code: string } | null;
  item: ItemRef;
  image: FileResource | null;
  unit: UnitRef;
  quantity: number;
  ngQuantity: number;
  note: string | null;
  orderedQuantity: number;
  issuedQuantity: number;
  onHandQuantity: number;
  heldQuantity: number;
  availableQuantity: number;
};

export type UnfulfilledOrderItem = {
  orderItemId: string;
  partner: BusinessPartnerRef;
  order: { id: string; code: string; buyerPoNo: string | null };
  job: { id: string; code: string } | null;
  item: ItemRef;
  image: FileResource | null;
  unit: UnitRef;
  orderedQuantity: number;
  issuedQuantity: number;
  onHandQuantity: number;
  heldQuantity: number;
  availableQuantity: number;
};
