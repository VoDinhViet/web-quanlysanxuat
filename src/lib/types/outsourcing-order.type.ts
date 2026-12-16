// Domain types for Gia công ngoài — Xuất đi gia công (OS-OUT).

import type { FileResource } from '@/lib/types/file.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';
import type { UserRef } from '@/lib/types/user.type';

// Khớp `OutsourcingOrderStatus` bên BE (be-quanlysanxuat/src/database/schemas/inventory/
// outsourcing-orders.ts) — vừa là trạng thái chứng từ vừa là tiến độ nhận hàng, gộp làm một cột DB.
// Phiếu đi DRAFT → PENDING_APPROVAL → APPROVED (hoặc REJECTED, sửa rồi gửi lại) → SENT khi xác nhận
// xuất gia công; từ SENT trở đi mới nhận hàng về được. BE không tính "quá hạn" thành giá trị riêng
// nên không có OVERDUE.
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

// Khớp `OutsourcingOrderOrigin` bên BE: phiếu lập từ công đoạn của Job hay lập thủ công.
export const OutsourcingOrderOrigin = {
  FROM_JOB: 'FROM_JOB',
  MANUAL: 'MANUAL',
} as const;

export type OutsourcingOrderOrigin =
  (typeof OutsourcingOrderOrigin)[keyof typeof OutsourcingOrderOrigin];

// Chỉ phiếu nháp hoặc bị từ chối mới sửa và gửi duyệt được (khớp `EDITABLE_STATUSES` bên BE).
export function canUpdateOutsourcingOrder(
  status: OutsourcingOrderStatus,
): boolean {
  return (
    status === OutsourcingOrderStatus.DRAFT ||
    status === OutsourcingOrderStatus.REJECTED
  );
}

// Mô tả dài cho Legend (OutsourcingOrderLegend.tsx) — cùng khuôn `purchaseOrderProgressDescriptions`
// (purchase-order.type.ts).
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

// Mirrors PageOutsourcingOrderResDto (GET /outsourcing-orders, danh sách) 1:1 — riêng biệt với
// OutsourcingOrderDetail bên dưới (không compose type này lên cái kia): hai endpoint khác nhau
// thật sự.
export type OutsourcingOrder = {
  id: string;
  code: string; // e.g. OS-OUT-0001
  supplier: SupplierRef;
  sendDate: string;
  expectedReturnDate: string | null; // có thể chưa đặt
  origin: OutsourcingOrderOrigin;
  status: OutsourcingOrderStatus;
  note: string | null;
  creatorBy: UserRef | null;
  totalQuantity: number; // Tổng SL gửi mọi dòng
  receivedQuantity: number; // Tổng SL đã nhận mọi dòng (phiếu OS-IN POSTED)
  remainingQuantity: number; // = totalQuantity - receivedQuantity, BE tính sẵn
  createdAt: string;
  updatedAt: string;
};

// Mirrors OutsourcingOrderItemResDto (1 dòng của phiếu — mỗi dòng 1 công đoạn/part).
// `itemCode`/`itemName` là snapshot bắt buộc và là nguồn hiển thị chính; `item`/`unit` chỉ có khi
// node gửi đi là SUPPLY (node COMPONENT không phải một item → null). `plannedQuantity` và
// `sentByOtherOrdersQuantity` tính lại lúc đọc, dùng để dựng form sửa phiếu nháp (còn được gửi =
// định mức − đã gửi ở phiếu khác).
export type OutsourcingOrderItem = {
  id: string;
  productionJobOperationId: string | null;
  productionJobBomItemId: string | null;
  operationId: string | null;
  itemCode: string;
  itemName: string;
  item: { id: string; code: string; name: string } | null;
  unit: UnitRef | null;
  image: FileResource | null; // ảnh node BOM của Job
  productionJob: { id: string; code: string } | null;
  operationCode: string;
  operationName: string;
  quantity: number; // SL gửi dòng này
  receivedQuantity: number; // SL đã nhận (Σ dòng OS-IN POSTED trỏ dòng này)
  plannedQuantity: number | null;
  sentByOtherOrdersQuantity: number;
  weight: number | null;
  area: number | null;
  note: string | null;
};

// Mirrors OutsourcingOrderResDto (GET /outsourcing-orders/:id) — riêng biệt với OutsourcingOrder
// ở trên (xem comment tại đó). BE hiện chưa join warehouse/items cho endpoint chi tiết (trang chi
// tiết đọc items qua route riêng, `GET /outsourcing-orders/:id/items`). `posterBy`/`postedAt` chỉ có
// từ khi xác nhận xuất (SENT); `rejectionReason` chỉ có khi đang REJECTED.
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
  hasActiveReceipts: boolean; // còn OS-IN chưa hủy → BE chặn hủy phiếu (E169)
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

// One row per công đoạn OUTSOURCE as-used of a Job — the create-wizard picker's source, also
// reused by ProductionJobOperationsTab.tsx to know how much a Job's own operation has already
// been sent. Mirrors `GET /outsourcing-orders/outsourceable-operations` (OutsourceableOperationResDto)
// 1:1, wire-nested — no client-side flattening needed (get-outsourceable-operations.api.ts just
// returns response.data). `job`/`bomItem`/`operation` are inlined (each used exactly once, no
// other domain reuses these exact ref shapes — same idiom as `job: {id, code} | null` in
// outbound-order.type.ts); `unit` reuses the shared `UnitRef` type since that ref shape repeats
// across every domain.
export type OutsourceableOperation = {
  productionJobOperationId: string; // id gửi lại khi tạo phiếu
  productionJobBomItemId: string; // node BOM của Job — gửi lại khi tạo phiếu
  itemId: string | null; // vật tư tham khảo, chỉ khi node là SUPPLY; null với node COMPONENT
  job: { id: string; code: string };
  bomItem: { code: string; name: string }; // snapshot BOM của Job — gửi lại làm itemCode/itemName
  operation: {
    operationId: string | null; // liên kết tham khảo tới công đoạn danh mục — null nếu mất liên kết
    code: string;
    name: string;
  };
  unit: UnitRef | null; // chỉ khi node là SUPPLY
  image: FileResource | null; // ảnh node BOM của Job
  plannedQuantity: number; // SL định mức (theo Job) — đóng băng lúc duyệt LSX
  sentQuantity: number; // SL đã gửi (OS-OUT trước, POSTED)
  remainingQuantity: number; // Còn được phép gửi = plannedQuantity − sentQuantity (BE tính SQL)
};
