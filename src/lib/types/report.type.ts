import type { ProductionJobStatus } from '@/lib/types/production-job.type';

/** Mirrors the backend's ReportStatsRes (GET /api/reports/stats). All `*TrendCount`/
 *  `*TrendPercent`/`upcomingDueWindowDays` fields are null when a startDate/endDate filter is
 *  applied — comparing against "yesterday"/"last week" stops making sense for a picked range. */
export type ReportStats = {
  runningOrders: number;
  runningOrdersTrendPercent: number | null;
  orderDueDate: number;
  orderDueDateTrendCount: number | null;
  upcomingDueOrders: number;
  upcomingDueWindowDays: number | null;
  runningJobs: number;
  runningJobsTrendCount: number | null;
  jobsWaitingQc: number;
  jobsWaitingQcTrendCount: number | null;
};

/** Mirrors the backend's ReportAlertsRes (GET /api/reports/alerts) — no query params, no
 *  trend fields, always current counts for the "Cảnh báo quan trọng" dashboard cards. */
export type ReportAlerts = {
  jobDueDate: number;
  outsourcingOrderDueDate: number;
  upcomingDeliveries: number;
};

/** Mirrors the backend's JobDueDateRes (GET /api/reports/job-due-date) — top 5 Job trễ hạn
 *  nhất, sorted by dueDate ascending (nhiều ngày trễ nhất trước), no pagination, no filter.
 *  `dueDate` is never null here (the backend query excludes rows where it is). */
export type JobDueDate = {
  id: string;
  code: string;
  orderCode: string;
  dueDate: string;
  status: ProductionJobStatus;
};

/** Mirrors the backend's OutsourcingOrderDueDateRes (GET /api/reports/outsourcing-order-due-date)
 *  — top 5 OS-OUT trễ hạn nhất, sorted by expectedReturnDate ascending (nhiều ngày trễ nhất
 *  trước), no pagination, no filter. `expectedReturnDate` is never null here (the backend query
 *  excludes rows where it is). */
export type OutsourcingOrderDueDate = {
  id: string;
  code: string;
  supplierName: string;
  expectedReturnDate: string;
};

/** Mirrors the backend's QcPassRateRes (GET /api/reports/qc-pass-rate) — luôn đủ 7 điểm liên
 *  tiếp theo ngày (giờ VN), kể cả ngày không có lần kiểm nào. `iqcPassRate`/`oqcPassRate` là `null`
 *  cho ngày đó, không phải `0` — "chưa kiểm gì" khác "kiểm hết đều FAIL". */
export type QcPassRatePoint = {
  date: string;
  iqcPassRate: number | null;
  oqcPassRate: number | null;
};

/** Mirrors the backend's PendingApprovalsRes (GET /api/reports/pending-approvals) — mỗi field
 *  chỉ > 0 khi user hiện tại có quyền xử lý module đó (approve; riêng `purchaseQuotationsToQuote` là
 *  create), ngược lại backend luôn trả 0; `purchaseRequestsToSubmit` là việc chờ của người tạo
 *  (đề xuất Nháp/Bị từ chối của chính họ, cần quyền create); `ncrsToProcess` cần quyền `ncr:update`;
 *  `outsourcingOrdersPending` cần quyền `outsourcing:approve`, `outsourcingOrdersToProcess` cần quyền
 *  `outsourcing:update`;
 *  riêng các "việc chờ" của kho/IQC/thanh toán (`inventoryReceiptsToPost`, `finishedGoodsReceiptsToPost`, `paymentRequestsToSubmit`,
 *  `paymentRequestsPending`, `supplierReturnsToPost`, `inventoryIssuesToPost`, `salesIssuesToPost`,
 *  `iqcToInspect`, `oqcToInspect`) thì ai cũng thấy. */
export type PendingApprovals = {
  purchaseRequests: number;
  purchaseRequestsToSubmit: number;
  purchaseQuotations: number;
  purchaseQuotationsToQuote: number;
  purchaseOrders: number;
  orders: number;
  productionOrders: number;
  inventoryRequisitions: number;
  outboundOrders: number;
  inventoryReceiptsToPost: number;
  finishedGoodsReceiptsToPost: number;
  paymentRequestsToSubmit: number;
  paymentRequestsPending: number;
  purchaseOrdersOverdue: number;
  ncrsPending: number;
  ncrsToProcess: number;
  outsourcingOrdersPending: number;
  outsourcingOrdersToProcess: number;
  supplierReturnsToPost: number;
  inventoryIssuesToPost: number;
  salesIssuesToPost: number;
  iqcToInspect: number;
  oqcToInspect: number;
  /** Số công đoạn của các node đã sẵn sàng làm trong các công đoạn người dùng được phân công (mọi công
   *  đoạn với người có quyền xem tất cả); ai cũng gọi được, chưa được phân công thì 0. */
  productionOperationsWaiting: number;
};

/** Mirrors the backend's ProductionProgressRes (GET /api/reports/production-progress).
 *  `breakdown` is always one entry per status, in ProductionJobStatus declaration order, even when
 *  a status has 0 jobs — the caller never needs to fill in missing statuses itself. */
export type ProductionProgress = {
  total: number;
  breakdown: Array<{
    status: ProductionJobStatus;
    count: number;
    percent: number;
  }>;
};
