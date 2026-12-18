import type { FileResource } from '@/lib/types/file.type';
import type { OrderItemRef, OrderRef } from '@/lib/types/order.type';

/** Mirrors the backend's real `production_orders.status` column (`GET /production-orders`,
 *  `GET /production-orders/:productionOrderId`) — one enum for both the list queue and the
 *  detail snapshot, since both read the same column. `PENDING → APPROVED` via `POST
 *  /production-orders/:id/approve`; `APPROVED → COMPLETED` là cascade tự động khi mọi Job của
 *  LSX hoàn thành (không qua route tay, xem
 *  be-quanlysanxuat/docs/decisions/production-lifecycle-closing.md). Không có `CANCELLED`. */
export enum ProductionOrderStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  COMPLETED = 'COMPLETED',
}

export const productionOrderStatusLabels: Record<
  ProductionOrderStatus,
  string
> = {
  [ProductionOrderStatus.PENDING]: 'Chờ duyệt',
  [ProductionOrderStatus.APPROVED]: 'Đã duyệt',
  [ProductionOrderStatus.COMPLETED]: 'Hoàn thành',
};

/** `ORDER` = LSX từ đơn hàng; `NCR` = LSX phụ sửa chữa / làm mới sinh từ một NCR. */
export const ProductionOrderSourceType = {
  ORDER: 'ORDER',
  NCR: 'NCR',
} as const;

export type ProductionOrderSourceType =
  (typeof ProductionOrderSourceType)[keyof typeof ProductionOrderSourceType];

/** Mirrors the backend's ProductionOrderRes — one row of `GET /production-orders`, the LSX
 *  queue screen. `id` is the production order's own id (used for `GET /production-orders/:id`);
 *  `order` is the order it belongs to. No `createdAt`/`creator` — the backend DTO doesn't expose
 *  them, so the queue can't show "Ngày tạo"/"Người tạo" columns. */
export type ProductionOrder = {
  id: string;
  code: string | null;
  order: OrderRef;
  status: ProductionOrderStatus;
  sourceType: ProductionOrderSourceType;
  // Mã NCR nguồn — chỉ có với LSX phụ (`sourceType = NCR`).
  ncrCode: string | null;
  productionOrderNote: string | null;
};

/** Mirrors the backend's ProductionOrderItemRes — one row of the decision table. `quantity`
 *  is seeded from a formula when the order is approved, but stays editable (via `PATCH
 *  /production-orders/:id`) for as long as the header is `PENDING`; `onHandQty`/`availableQty`
 *  are a snapshot taken at that seed time, not recomputed live. */
export type ProductionOrderDetailItem = {
  orderItemId: string;
  item: OrderItemRef;
  // SL PO.
  orderQty: number;
  // Tồn TP tại thời điểm duyệt PO.
  onHandQty: number;
  // Khả dụng tại thời điểm duyệt PO — onHand trừ reserved của mọi PO khác (loại trừ chính PO
  // đang xem).
  availableQty: number;
  // Số lượng sản xuất — sửa được qua PATCH khi LSX còn PENDING, chốt lại khi duyệt LSX.
  quantity: number;
  // Accepted NG, added to the job's purchased supplies; editable with the quantity while the order
  // is PENDING. A fixed quantity when `ngQuantity` is set (`ngPercent` is then 0), otherwise a percent.
  ngPercent: number;
  ngQuantity: number | null;
  // Lấy từ tồn — max(0, SL PO - Số lượng sản xuất), backend tính lại sau mỗi lần lưu.
  fromStockQty: number;
};

/** Mirrors the backend's ProductionOrderDetailRes, keyed by the production order's own id
 *  (not the order's id). */
export type ProductionOrderDetail = {
  id: string;
  // Mã LSX — null cho tới khi duyệt (backend sinh mã lúc đó).
  code: string | null;
  status: ProductionOrderStatus;
  approvedAt: string | null;
  order: OrderRef;
  sourceType: ProductionOrderSourceType;
  ncrCode: string | null;
  ncrId: string | null;
  items: ProductionOrderDetailItem[];
  // Bản scan/PDF của LSX đã ký tên đóng dấu
  signedFile?: FileResource | null;
  // Mức NG cho phép áp từng công đoạn của mỗi JOB: theo % SL kế hoạch hoặc SL cố định, tối đa một
  // trong hai có giá trị; cả hai null = chưa đặt. Vượt mức chỉ cảnh báo.
  allowedNgPercent: number | null;
  allowedNgQuantity: number | null;
  // Every Job follows the NG-threshold rule, so the per-operation allowance above does not apply.
  usesNgThreshold: boolean;
};

/** Mirrors the backend's `production_order_logs.action` column. `COMPLETED` ghi khi LSX tự đóng
 *  (cascade, không phải hành động tay của user). */
export enum ProductionOrderLogAction {
  CREATED = 'CREATED',
  QUANTITY_UPDATED = 'QUANTITY_UPDATED',
  APPROVED = 'APPROVED',
  SIGNED_FILE_UPDATED = 'SIGNED_FILE_UPDATED',
  COMPLETED = 'COMPLETED',
  NG_ALLOWANCE_UPDATED = 'NG_ALLOWANCE_UPDATED',
}

export const productionOrderLogActionLabels: Record<
  ProductionOrderLogAction,
  string
> = {
  [ProductionOrderLogAction.CREATED]: 'Tạo LSX',
  [ProductionOrderLogAction.QUANTITY_UPDATED]: 'Cập nhật SL sản xuất',
  [ProductionOrderLogAction.APPROVED]: 'Duyệt LSX',
  [ProductionOrderLogAction.SIGNED_FILE_UPDATED]: 'Cập nhật file LSX đã ký',
  [ProductionOrderLogAction.COMPLETED]: 'Hoàn thành LSX',
  [ProductionOrderLogAction.NG_ALLOWANCE_UPDATED]: 'Đặt mức NG cho phép',
};

/** Mirrors the backend's UserRefRes, for the log's `performerBy` relation. Not shared with
 *  order.type.ts's OrderUserRef — each domain owns its own local ref type even when the shape
 *  is identical, per this repo's convention. */
export type ProductionOrderLogPerformerRef = {
  id: string;
  code: string;
  fullName: string;
};

/** Mirrors the backend's ProductionOrderLogRes — one row of
 *  `GET /production-orders/:productionOrderId/logs`. `content` is already a ready-to-display
 *  Vietnamese sentence generated server-side at write time — not raw data to build a sentence
 *  from client-side. */
export type ProductionOrderLog = {
  id: string;
  action: ProductionOrderLogAction;
  content: string;
  performerBy: ProductionOrderLogPerformerRef | null;
  createdAt: string;
};
