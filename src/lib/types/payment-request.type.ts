import type { FileResource } from '@/lib/types/file.type';
import type { Currency } from '@/lib/types/order.type';
import type { PaymentTerm } from '@/lib/types/payment-term.type';
import type { VatByRate } from '@/lib/types/purchase-order.type';

export const PaymentRequestStatus = {
  DRAFT: 'DRAFT',
  PENDING: 'PENDING',
  REJECTED: 'REJECTED',
  PAID: 'PAID',
  CANCELLED: 'CANCELLED',
} as const;

export type PaymentRequestStatus =
  (typeof PaymentRequestStatus)[keyof typeof PaymentRequestStatus];

export const paymentRequestStatusLabels: Record<PaymentRequestStatus, string> =
  {
    [PaymentRequestStatus.DRAFT]: 'Nháp',
    [PaymentRequestStatus.PENDING]: 'Chờ thanh toán',
    [PaymentRequestStatus.REJECTED]: 'Bị từ chối',
    [PaymentRequestStatus.PAID]: 'Đã thanh toán',
    [PaymentRequestStatus.CANCELLED]: 'Đã hủy',
  };

export type PaymentRequestSupplierRef = {
  id: string;
  code: string;
  name: string;
  address: string;
  phoneNumber: string;
  email: string | null;
};

export type PaymentRequestPoRef = {
  id: string;
  code: string;
  orderDate: string;
  paymentTerm: PaymentTerm | null;
  expectedDate: string | null;
  assignedUser: PaymentRequestUserRef | null;
};

export type PaymentRequestUserRef = {
  id: string;
  code: string;
  fullName: string;
};

export type PaymentRequest = {
  id: string;
  code: string;
  purchaseOrders: PaymentRequestPoRef[];
  supplier: PaymentRequestSupplierRef;
  currency: Currency;
  exchangeRate: number;
  purchaseOrderTotalAmount: number;
  advancePaymentAmount: number;
  requestedAmount: number;
  extraCost: number;
  extraCostNote?: string | null;
  supplierInvoiceNo: string | null;
  isUrgent: boolean;
  status: PaymentRequestStatus;
  createdAt: string;
  staleRejectionDays?: number | null;
};

export const PaymentRequestItemType = {
  RECEIPT: 'RECEIPT',
  SUPPLIER_RETURN: 'SUPPLIER_RETURN',
  RECEIPT_CORRECTION: 'RECEIPT_CORRECTION',
  OTHER_COST: 'OTHER_COST',
  ADVANCE_PAYMENT: 'ADVANCE_PAYMENT',
} as const;

export type PaymentRequestItemType =
  (typeof PaymentRequestItemType)[keyof typeof PaymentRequestItemType];

export type PaymentRequestItem = {
  id: string;
  itemType: PaymentRequestItemType;
  purchaseOrderId: string;
  purchaseOrderCode: string;
  inventoryReceiptId: string | null;
  inventoryReceiptItemId: string | null;
  receiptCode: string | null;
  supplyCode: string | null;
  supplyName: string | null;
  unit: string | null;
  quotationUnit: string | null;
  orderedQty: number | null;
  receivedQty: number | null;
  billedQuantity: number | null;
  isCorrected: boolean;
  unbilledQuantity: number | null;
  unitPrice: number | null;
  lineTotal: number;
  vatPercent: number | null;
  vatAmount: number;
  amountWithVat: number;
};

export type BillableLine = {
  inventoryReceiptItemId: string;
  inventoryReceiptId: string;
  receiptCode: string;
  postedAt: string | null;
  purchaseOrderId: string;
  purchaseOrderCode: string;
  currency: Currency;
  supplyCode: string;
  supplyName: string;
  unit: string;
  quotationUnit: string | null;
  receivedQuantity: number;
  unbilledQuantity: number;
  unitPrice: number;
  vatPercent: number;
  subtotal: number;
  vatAmount: number;
  amount: number;
};

export type BillableOrder = {
  id: string;
  code: string;
  otherCost: number;
  advancePaymentAmount: number;
};

export type BillableReceipt = {
  id: string;
  code: string;
  postedAt: string;
  supplier: Pick<PaymentRequestSupplierRef, 'id' | 'code' | 'name'>;
  purchaseOrders: Pick<PaymentRequestPoRef, 'id' | 'code'>[];
  lineCount: number;
  amounts: { currency: Currency; amount: number }[];
};

export type BillableItems = {
  lines: BillableLine[];
  purchaseOrders: BillableOrder[];
};

export type PaymentRequestDetail = {
  id: string;
  code: string;
  purchaseOrders: PaymentRequestPoRef[];
  supplier: PaymentRequestSupplierRef;
  currency: Currency;
  exchangeRate: number;
  purchaseOrderTotalAmount: number;
  requestedAmount: number;
  extraCost: number;
  extraCostNote?: string | null;
  advancePaymentAmount: number;
  advancePaymentNote: string | null;
  purchaseOrderNote: string | null;
  supplierInvoiceNo: string | null;
  isUrgent: boolean;
  subtotal: number;
  vatAmount: number;
  vatByRate: VatByRate[];
  otherCost: number;
  otherCostNote: string | null;
  dueDate: string;
  status: PaymentRequestStatus;
  items: PaymentRequestItem[];
  files: FileResource[];
  note: string | null;
  createdBy: PaymentRequestUserRef | null;
  createdAt: string;
  sentBy: PaymentRequestUserRef | null;
  sentAt: string | null;
  rejectedBy: PaymentRequestUserRef | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  paidBy: PaymentRequestUserRef | null;
  paidAt: string | null;
  cancelledBy: PaymentRequestUserRef | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
};

export enum PaymentRequestLogAction {
  CREATED = 'CREATED',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
  SENT = 'SENT',
  REJECTED = 'REJECTED',
  ITEMS_CHANGED = 'ITEMS_CHANGED',
}

export const paymentRequestLogActionLabels: Record<
  PaymentRequestLogAction,
  string
> = {
  [PaymentRequestLogAction.CREATED]: 'Tạo YCTT',
  [PaymentRequestLogAction.PAID]: 'Xác nhận thanh toán',
  [PaymentRequestLogAction.CANCELLED]: 'Hủy YCTT',
  [PaymentRequestLogAction.SENT]: 'Đề nghị thanh toán',
  [PaymentRequestLogAction.REJECTED]: 'Từ chối thanh toán',
  [PaymentRequestLogAction.ITEMS_CHANGED]: 'Đổi dòng thanh toán',
};

export type PaymentRequestLog = {
  id: string;
  action: PaymentRequestLogAction;
  content: string;
  performerBy: PaymentRequestUserRef | null;
  createdAt: string;
};
