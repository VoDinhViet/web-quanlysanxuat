import type { FileResource } from '@/lib/types/file.type';
import type { Currency } from '@/lib/types/order.type';
import type { PaymentTerm } from '@/lib/types/payment-term.type';
import type { PurchaseQuotationStatus } from '@/lib/types/purchase-quotation.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';

export const PurchaseOrderStatus = {
  PENDING_CONFIRMATION: 'PENDING_CONFIRMATION',
  ORDERED: 'ORDERED',
  CANCELLED: 'CANCELLED',
} as const;

export type PurchaseOrderStatus =
  (typeof PurchaseOrderStatus)[keyof typeof PurchaseOrderStatus];

export const purchaseOrderStatusLabels: Record<PurchaseOrderStatus, string> = {
  [PurchaseOrderStatus.PENDING_CONFIRMATION]: 'Chờ xác nhận',
  [PurchaseOrderStatus.ORDERED]: 'Đã đặt hàng',
  [PurchaseOrderStatus.CANCELLED]: 'Đã hủy',
};

export const purchaseOrderStatusDescriptions: Record<
  PurchaseOrderStatus,
  string
> = {
  [PurchaseOrderStatus.PENDING_CONFIRMATION]:
    'Chờ xác nhận để đặt hàng với NCC',
  [PurchaseOrderStatus.ORDERED]: 'Đã đặt với NCC, chờ nhận hàng',
  [PurchaseOrderStatus.CANCELLED]: 'Đơn đã bị hủy',
};

export const PurchaseOrderProgress = {
  PENDING_CONFIRMATION: 'PENDING_CONFIRMATION',
  ORDERED: 'ORDERED',
  RECEIVING: 'RECEIVING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type PurchaseOrderProgress =
  (typeof PurchaseOrderProgress)[keyof typeof PurchaseOrderProgress];

export const purchaseOrderProgressLabels: Record<
  PurchaseOrderProgress,
  string
> = {
  [PurchaseOrderProgress.PENDING_CONFIRMATION]: 'Chờ xác nhận',
  [PurchaseOrderProgress.ORDERED]: 'Đã đặt hàng',
  [PurchaseOrderProgress.RECEIVING]: 'Đang nhận hàng',
  [PurchaseOrderProgress.COMPLETED]: 'Hoàn tất',
  [PurchaseOrderProgress.CANCELLED]: 'Đã hủy',
};

export const purchaseOrderProgressDescriptions: Record<
  PurchaseOrderProgress,
  string
> = {
  [PurchaseOrderProgress.PENDING_CONFIRMATION]:
    'Chờ xác nhận để đặt hàng với NCC',
  [PurchaseOrderProgress.ORDERED]: 'Đã đặt với NCC, chưa nhận hàng',
  [PurchaseOrderProgress.RECEIVING]: 'Đã nhận một phần',
  [PurchaseOrderProgress.COMPLETED]: 'Đã nhận đủ số lượng đặt',
  [PurchaseOrderProgress.CANCELLED]: 'Đơn đã bị hủy',
};

export type VatByRate = {
  vatPercent: number;
  vatAmount: number;
};

export type PurchaseOrderSourceRef = {
  id: string;
  code: string;
};

export type PurchaseOrderUserRef = {
  id: string;
  code: string;
  fullName: string;
};

export type PurchaseOrder = {
  id: string;
  code: string;
  supplier: SupplierRef;
  status: PurchaseOrderStatus;
  orderDate: string;
  expectedDate: string | null;
  assignedUser: PurchaseOrderUserRef | null;
  paymentTerm: PaymentTerm | null;
  itemCount: number;
  currency: Currency;
  exchangeRate: number;
  totalAmount: number;
  progress: PurchaseOrderProgress;
  purchaseRequests: PurchaseOrderSourceRef[];
  quotation: PurchaseOrderSourceRef | null;
  ordererBy: PurchaseOrderUserRef | null;
  orderedAt: string | null;
  cancellerBy: PurchaseOrderUserRef | null;
  cancelledAt: string | null;
  closedAt: string | null;
  creatorBy: PurchaseOrderUserRef | null;
  createdAt: string;
  updatedAt: string;
};

export type PurchaseOrderItemDetail = {
  id: string;
  quantity: number;
  receivedQuantity: number;
  onHand: number;
  neededDate: string;
  quantityAdjustmentReason: string | null;
  unitPrice: number | null;
  quotationUnit: string | null;
  quotationQuantity: number | null;
  vatPercent: number;
  lineTotal: number;
  vatAmount: number;
  amountWithVat: number;
  earlyCloseAmount: number | null;
  note: string | null;
  purchaseRequestItem: {
    id: string;
    quantity: number;
    note: string | null;
    purchaseRequest: { id: string; code: string };
    item: {
      id: string;
      code: string;
      name: string;
      unit: UnitRef;
      image?: FileResource | null;
    };
  };
};

export type PurchaseOrderDetail = {
  id: string;
  code: string;
  supplier: SupplierRef;
  status: PurchaseOrderStatus;
  progress: PurchaseOrderProgress;
  orderDate: string;
  expectedDate: string | null;
  assignedUser: PurchaseOrderUserRef | null;
  paymentTerm: PaymentTerm | null;
  note: string | null;
  currency: Currency;
  exchangeRate: number;
  subtotal: number;
  vatAmount: number;
  vatByRate: VatByRate[];
  otherCost: number;
  otherCostNote: string | null;
  totalAmount: number;
  advancePaymentAmount: number;
  advancePaymentNote: string | null;
  balanceDue: number;
  quotation: { id: string; code: string } | null;
  quotationStatus: PurchaseQuotationStatus | null;
  canReopenQuotation: boolean;
  reopenBlockedBy: { id: string; code: string }[];
  items: PurchaseOrderItemDetail[];
  ordererBy: PurchaseOrderUserRef | null;
  orderedAt: string | null;
  cancellerBy: PurchaseOrderUserRef | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  closerBy: PurchaseOrderUserRef | null;
  closedAt: string | null;
  closureReason: string | null;
  canClose: boolean;
  earlyCloseTotalAmount: number | null;
  closeBlockedBy: { id: string; code: string }[];
  cancelBlockedBy: { id: string; code: string }[];
  creatorBy: PurchaseOrderUserRef | null;
  createdAt: string;
  updatedAt: string;
};

export type ReceivablePurchaseOrder = Pick<
  PurchaseOrder,
  'id' | 'code' | 'supplier' | 'orderDate' | 'expectedDate' | 'progress'
>;

export type ReceivablePurchaseOrderItem = Pick<
  PurchaseOrderItemDetail,
  | 'id'
  | 'quantity'
  | 'receivedQuantity'
  | 'onHand'
  | 'quotationUnit'
  | 'quotationQuantity'
> & {
  purchaseRequestItem: Pick<
    PurchaseOrderItemDetail['purchaseRequestItem'],
    'id' | 'note' | 'item'
  >;
};

export type ReceivablePurchaseOrderDetail = ReceivablePurchaseOrder & {
  closedAt: string | null;
  items: ReceivablePurchaseOrderItem[];
};
