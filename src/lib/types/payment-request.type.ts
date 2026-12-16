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

/** Mirrors the backend's `PaymentRequestSupplierRefResDto` (`PickType(SupplierResDto, [...])`) —
 *  `address`/`phoneNumber` are non-null there, only `email` is nullable. */
export type PaymentRequestSupplierRef = {
  id: string;
  code: string;
  name: string;
  address: string;
  phoneNumber: string;
  email: string | null;
};

/** Mirrors the backend's `PaymentRequestPurchaseOrderRefResDto` — `paymentTerm`/`expectedDate`/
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

/** Mirrors the backend's `UserRefResDto`, nested on `createdBy`/`paidBy`/`cancelledBy` — same
 *  shape as `PurchaseOrderUserRef` (`purchase-order.type.ts`), declared locally per the
 *  "features don't import each other's domain types" convention already applied there. */
export type PaymentRequestUserRef = {
  id: string;
  code: string;
  fullName: string;
};

/** Wire-accurate mirror of `PagePaymentRequestResDto` — the list page's row. */
export type PaymentRequest = {
  id: string;
  code: string;
  purchaseOrder: PaymentRequestPoRef;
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
};

/** One supply line inside a payment request — read back from the source PO's items, not
 *  stored on `payment_requests` itself. Mirrors `PaymentRequestItemResDto`. */
export type PaymentRequestItem = {
  id: string;
  supplyCode: string;
  supplyName: string;
  unit: string;
  orderedQty: number;
  receivedQty: number;
  quotationUnit?: string | null;
  orderedQuotationQty?: number | null;
  receivedQuotationQty?: number | null;
  unitPrice: number;
  lineTotal: number;
  vatPercent: number;
  vatAmount: number;
  amountWithVat: number;
};

/** Wire-accurate mirror of `PaymentRequestResDto` (`GET /payment-requests/:id`) — no
 *  `statusHistory` array on the wire; the sidebar timeline is built client-side from
 *  `createdBy/createdAt`, `paidBy/paidAt`, `cancelledBy/cancelledAt`, see
 *  `payment-request-timeline.ts`. */
export type PaymentRequestDetail = {
  id: string;
  code: string;
  purchaseOrder: PaymentRequestPoRef;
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
};

/** Mirrors the backend's `PaymentRequestLogResDto` — one row of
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
