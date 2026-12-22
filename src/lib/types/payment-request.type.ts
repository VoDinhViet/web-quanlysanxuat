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

/** Mirrors the backend's `PaymentRequestSupplierRefRes` (`PickType(SupplierRes, [...])`) —
 *  `address`/`phoneNumber` are non-null there, only `email` is nullable. */
export type PaymentRequestSupplierRef = {
  id: string;
  code: string;
  name: string;
  address: string;
  phoneNumber: string;
  email: string | null;
};

/** Mirrors the backend's `PaymentRequestPurchaseOrderRefRes` — `paymentTerm`/`expectedDate`/
 *  `assignedUser` let the detail header explain *why* `dueDate` falls where it does, and who's
 *  handling the PO, without a second query to `purchase-orders`. */
export type PaymentRequestPoRef = {
  id: string;
  code: string;
  orderDate: string;
  paymentTerm: PaymentTerm | null;
  expectedDate: string | null;
  assignedUser: PaymentRequestUserRef | null;
};

/** Mirrors the backend's `UserRefRes`, nested on `createdBy`/`paidBy`/`cancelledBy` — same
 *  shape as `PurchaseOrderUserRef` (`purchase-order.type.ts`), declared locally per the
 *  "features don't import each other's domain types" convention already applied there. */
export type PaymentRequestUserRef = {
  id: string;
  code: string;
  fullName: string;
};

/** Wire-accurate mirror of `PagePaymentRequestRes` — the list page's row. */
export type PaymentRequest = {
  id: string;
  code: string;
  /** One request may span several purchase orders of the same supplier. */
  purchaseOrders: PaymentRequestPoRef[];
  supplier: PaymentRequestSupplierRef;
  /** Every amount of the request is in the purchase order's currency. */
  currency: Currency;
  exchangeRate: number;
  purchaseOrderTotalAmount: number;
  /** Tiền đã tạm ứng cho NCC, đã trừ khỏi `requestedAmount`. */
  advancePaymentAmount: number;
  requestedAmount: number;
  /** Chi phí phát sinh thêm sau khi đặt hàng (nếu có). */
  extraCost: number;
  extraCostNote?: string | null;
  /** Số hóa đơn NCC do người dùng nhập. */
  supplierInvoiceNo: string | null;
  /** Yêu cầu thanh toán gấp (true) hay bình thường (false). */
  isUrgent: boolean;
  status: PaymentRequestStatus;
  createdAt: string;
  /** Days since the rejection; set on the list only, once the rejection is stale. */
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

/** One stored money line of a payment request. Other cost and advance lines belong to a purchase
 *  order only, so every goods field is `null` on them. Mirrors `PaymentRequestItemRes`. */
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
  /** In the quoted unit when there is one; negative on a supplier return credit. */
  billedQuantity: number | null;
  /** The warehouse corrected the received quantity of the receipt line. */
  isCorrected: boolean;
  /** Still billable on the same receipt line, on top of this one. */
  unbilledQuantity: number | null;
  unitPrice: number | null;
  lineTotal: number;
  vatPercent: number | null;
  vatAmount: number;
  amountWithVat: number;
};

/** A posted receipt line that is not fully billed yet; a negative quantity is a credit that is
 *  always taken into the request. Mirrors `billableLineResSchema`. */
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

/** Other cost and advance of a purchase order that no payment request has taken yet. */
export type BillableOrder = {
  id: string;
  code: string;
  otherCost: number;
  advancePaymentAmount: number;
};

/** A posted receipt with goods no payment request has taken yet. Mirrors `BillableReceiptRes`. */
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

/** Wire-accurate mirror of `PaymentRequestRes` (`GET /payment-requests/:id`) — no
 *  `statusHistory` array on the wire; the sidebar timeline is built client-side from
 *  `createdBy/createdAt`, `paidBy/paidAt`, `cancelledBy/cancelledAt`, see
 *  `payment-request-timeline.ts`. */
export type PaymentRequestDetail = {
  id: string;
  code: string;
  purchaseOrders: PaymentRequestPoRef[];
  supplier: PaymentRequestSupplierRef;
  /** Every amount of the request is in the purchase order's currency. */
  currency: Currency;
  exchangeRate: number;
  purchaseOrderTotalAmount: number;
  requestedAmount: number;
  /** Chi phí phát sinh thêm sau khi đặt hàng + diễn giải (nếu có). */
  extraCost: number;
  extraCostNote?: string | null;
  /** Tiền đã tạm ứng cho NCC + diễn giải; `requestedAmount` = tổng tiền PO − tạm ứng. */
  advancePaymentAmount: number;
  advancePaymentNote: string | null;
  purchaseOrderNote: string | null;
  supplierInvoiceNo: string | null;
  isUrgent: boolean;
  /** Cách ra tổng tiền PO: tiền hàng + VAT + chi phí khác. */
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

/** Mirrors the backend's `payment_request_logs.action` column. `CREATED` is the one automatic
 *  milestone (no actor) — a payment request only ever auto-generates, never created by hand. */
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

/** Mirrors the backend's `PaymentRequestLogRes` — one row of
 *  `GET /payment-requests/:id/logs`. `content` is already a ready-to-display Vietnamese sentence
 *  generated server-side at write time — not raw data to build a sentence from client-side.
 *  `performerBy` NULL means the automatic `CREATED` milestone, not a deleted user. */
export type PaymentRequestLog = {
  id: string;
  action: PaymentRequestLogAction;
  content: string;
  performerBy: PaymentRequestUserRef | null;
  createdAt: string;
};
