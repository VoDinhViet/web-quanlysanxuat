// Domain types for Outbound Orders (Giao hàng - DO)

import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { InventoryIssueStatus } from '@/lib/types/inventory-issue.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { UnitRef } from '@/lib/types/unit.type';
import type { UserRef } from '@/lib/types/user.type';

// Khớp đúng `OutboundOrderStatus` bên BE (be-quanlysanxuat/src/database/schemas/inventory/
// outbound-orders.ts). Vòng đời: DRAFT --send--> PENDING_APPROVAL --approve--> PENDING_DELIVERY
// ("Chờ xuất kho", BE sinh phiếu xuất kho SALES nháp) --kho ghi sổ phiếu xuất--> DELIVERED (điểm
// cuối), nhánh PENDING_APPROVAL --reject--> REJECTED --send--> PENDING_APPROVAL. Gate OQC (E205)
// chạy ở cả send và approve. DRAFT/PENDING_APPROVAL/PENDING_DELIVERY --cancel--> CANCELLED (điểm
// cuối, BUG-090); DRAFT có thêm đường xoá hẳn (không qua CANCELLED).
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

// Hóa đơn xuất ở hệ thống khác, DO chỉ ghi lại để theo dõi. Mặc định NOT_ISSUED; lưu số + ngày hóa
// đơn (chỉ khi DO đã giao) thì BE tự chuyển ISSUED.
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

// Sửa (PATCH) chỉ hợp lệ khi còn DRAFT (BE gate E259) — khuôn canUpdateInventoryReceipt.
export function canUpdateOutboundOrder(status: OutboundOrderStatus): boolean {
  return status === OutboundOrderStatus.DRAFT;
}

// Khớp đúng `FulfillmentType` bên BE (cùng file schema) — tên giữ nguyên không tiền tố "Outbound",
// mirror thẳng tên enum BE dùng. Đổi tên từ `DeliveryMethod` (2 giá trị ON_SITE/EXPRESS) sang
// `FulfillmentType` (3 giá trị) khi BE đổi tên field deliveryMethod → fulfillmentType.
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

// Mirrors PageOutboundOrderRes (GET /outbound-orders, danh sách) 1:1 — riêng biệt với
// OutboundOrderDetail bên dưới (không compose type này lên cái kia): list không trả audit trail
// send/approve/reject, chỉ detail mới có. Không có warehouse — BE bỏ warehouseId khỏi
// outbound_orders.
export type OutboundOrder = {
  id: string;
  code: string; // e.g. DO-250608-001
  partner: BusinessPartnerRef;
  fulfillmentDate: string;
  fulfillmentType: FulfillmentType;
  status: OutboundOrderStatus;
  // Mã đơn hàng nguồn — mảng, không phải 1 mã: một DO có thể gộp nhiều dòng PO từ nhiều đơn hàng
  // khác nhau. Rỗng khi phiếu chưa có dòng nào.
  orderCodes: string[];
  // Số PO của khách (orders.buyerPoNo) của các đơn nguồn — bỏ qua đơn chưa nhập PO.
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

// Mirrors OutboundOrderStatsRes (GET /outbound-orders/stats).
export type OutboundOrderStats = {
  total: number;
  // Số DO đã giao (DELIVERED) mà chưa xuất hóa đơn.
  notInvoiced: number;
};

// Mirrors OutboundOrderRes (GET /outbound-orders/:id) — khai riêng theo đúng nguyên tắc
// list/detail độc lập (xem outsourcing-order.type.ts). senderBy/approverBy/rejecterBy (+ *At) là
// audit trail của send/approve/reject; rejectionReason chỉ có ý nghĩa khi status = REJECTED.
export type OutboundOrderDetail = {
  id: string;
  code: string;
  partner: BusinessPartnerRef;
  fulfillmentDate: string;
  fulfillmentType: FulfillmentType;
  status: OutboundOrderStatus;
  note: string | null;
  // 4 field vận chuyển (BUG-090, mở rộng theo UI Spec) — tất cả nullable, sửa được ở cả Create
  // lẫn Sửa (edit-inline trên trang Chi tiết).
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
  // Phiếu xuất kho SALES BE sinh khi duyệt; null khi DO chưa được duyệt.
  inventoryIssue: {
    id: string;
    code: string;
    status: InventoryIssueStatus;
  } | null;
  createdAt: string;
  updatedAt: string;
};

// Mirrors OutboundOrderItemRes (1 dòng của phiếu — mỗi dòng ứng với 1 dòng PO nguồn).
// `order`/`productionJob` khai inline {id, code} thay vì tái dùng OrderRef/một job-ref type toàn
// cục — cả hai type đó có nhiều field hơn hẳn những gì endpoint này thực sự trả về. 5 field tồn
// kho cuối (BUG-090) cùng khuôn UnfulfilledOrderItem bên dưới — `heldQuantity` đã loại chính
// phiếu đang xem/sửa (BE truyền `excludeOutboundOrderId = outboundOrderId`).
export type OutboundOrderItem = {
  id: string;
  order: { id: string; code: string; buyerPoNo: string | null };
  // Dòng PO nguồn (order_items) — round-trip nguyên vẹn khi Sửa (BUG-090), không hiển thị/sửa
  // trực tiếp trên UI.
  orderItemId: string;
  productionJob: { id: string; code: string } | null;
  item: ItemRef;
  image: FileResource | null;
  unit: UnitRef;
  quantity: number; // SL giao dòng này (ngăn OK)
  ngQuantity: number; // taken from the NG compartment
  note: string | null;
  orderedQuantity: number;
  issuedQuantity: number;
  onHandQuantity: number;
  heldQuantity: number;
  availableQuantity: number;
};

// One row per dòng PO chưa hoàn thành, eligible cho bước ① wizard "Tạo phiếu giao hàng" (và popup
// "Thêm từ PO/Job" khi Sửa) — mirrors GET /outbound-orders/unfulfilled-order-items
// (UnfulfilledOrderItemRes) 1:1. 5 field tồn kho cuối (BUG-090) — `availableQuantity =
// onHandQuantity − heldQuantity`, chỉ để hiển thị, không thay `E194` (vẫn tính lại ở BE khi lưu).
// Lọc phía BE theo khách hàng / PO / Job / thành phẩm / còn có thể giao — giới hạn thật (không vượt
// SL đặt) được BE kiểm khi tạo phiếu (E193, dự phòng, chưa route nào ném).
// `order.code` là mã SO nội bộ, `order.buyerPoNo` là số PO của khách (cột "PO" hiển thị).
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
