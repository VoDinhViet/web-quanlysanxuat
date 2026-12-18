import type { SuppliedByParty } from '@/lib/types/bom-line.type';
import type { FileResource } from '@/lib/types/file.type';
import type { ItemFile, ItemRef } from '@/lib/types/item.type';
import type { NcrProductionAction } from '@/lib/types/ncr.type';
import type { OperationType } from '@/lib/types/operation.type';
import type { OrderBusinessPartnerRef, OrderRef } from '@/lib/types/order.type';
import type { UnitRef } from '@/lib/types/unit.type';

/** Mirrors the backend's real `production_jobs.status` column (`GET /production-jobs`,
 *  `GET /production-jobs/:jobId`). Khôi phục điểm kết thúc 2026-08-24 — `PENDING → IN_PROGRESS →
 *  WAITING_QC → WAITING_DELIVERY → COMPLETED`, một chiều, không đường lùi (xem
 *  `be-quanlysanxuat/docs/decisions/production-lifecycle-closing.md`). */
export enum ProductionJobStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  // An undecided operation NCR, or NG over the allowance with no NCR: no report, close or reopen.
  SUSPENDED = 'SUSPENDED',
  WAITING_QC = 'WAITING_QC',
  WAITING_DELIVERY = 'WAITING_DELIVERY',
  COMPLETED = 'COMPLETED',
}

export enum ProductionJobWarning {
  NORMAL = 'NORMAL',
  DUE_SOON = 'DUE_SOON',
  URGENT = 'URGENT',
  OVERDUE = 'OVERDUE',
  COMPLETED = 'COMPLETED',
}

export const productionJobWarningLabels: Record<ProductionJobWarning, string> =
  {
    [ProductionJobWarning.NORMAL]: 'Bình thường',
    [ProductionJobWarning.DUE_SOON]: 'Sắp tới hạn',
    [ProductionJobWarning.URGENT]: 'Gấp',
    [ProductionJobWarning.OVERDUE]: 'Trễ hạn',
    [ProductionJobWarning.COMPLETED]: 'Hoàn thành',
  };

export const productionJobStatusLabels: Record<ProductionJobStatus, string> = {
  [ProductionJobStatus.PENDING]: 'Chưa SX',
  [ProductionJobStatus.IN_PROGRESS]: 'Đang SX',
  [ProductionJobStatus.SUSPENDED]: 'Treo vì NCR',
  [ProductionJobStatus.WAITING_QC]: 'Yêu cầu QC',
  [ProductionJobStatus.WAITING_DELIVERY]: 'Chờ giao hàng',
  [ProductionJobStatus.COMPLETED]: 'Hoàn thành',
};

/** Mirrors the backend's ProductionJobStatsRes (GET /api/production-jobs/stats): Job counts per
 *  status under the list's filters, status itself excluded. */
export type ProductionJobStats = {
  total: number;
  pending: number;
  inProgress: number;
  suspended: number;
  waitingQc: number;
  waitingDelivery: number;
  completed: number;
};

/** Mirrors the backend's ProductionJobRes — one row of `GET /production-jobs`, the "Quản lý
 *  sản xuất" screen. Split off from the detail shape 2026-07-31: the list only carries the columns
 *  the table needs, not the full Job (no `product` object, `startedAt` — those are
 *  `GET /production-jobs/:jobId`-only). `warning`/`producedQty` removed 2026-08-01 along with
 *  `producedQty`/`rejectedQty` off the `production_jobs` table itself — the backend has no
 *  progress-reporting route yet. */
export type ProductionJob = {
  id: string;
  code: string;
  orderCode: string;
  buyerPoNo: string | null;
  item: ItemRef;
  partner: OrderBusinessPartnerRef | null;
  image: FileResource | null;
  quantity: number;
  orderDate: string;
  dueDate: string | null;
  status: ProductionJobStatus;
  // LSX phụ từ NCR: REWORK (sửa chữa) / REMAKE (làm mới); null = Job từ LSX đơn hàng.
  ncrAction: NcrProductionAction | null;
};

/** Mirrors the backend's ProductionJobDetailRes (`GET /production-jobs/:jobId`) — joins in
 *  the parent order, its partner and the FG item (`OrderBaseRes`/`BusinessPartnerBaseRes`/
 *  `ItemRefRes` server-side). `productionOrderId` has no matching LSX code on this endpoint —
 *  the detail screen links to the LSX by id instead of rendering its code. */
export type ProductionJobDetail = {
  id: string;
  code: string;
  productionOrderId: string;
  // LSX phụ từ NCR: REWORK (sửa chữa) / REMAKE (làm mới); null = Job từ LSX đơn hàng.
  ncrAction: NcrProductionAction | null;
  // NCR nguồn của LSX phụ; null = Job từ LSX đơn hàng.
  ncrId: string | null;
  ncrCode: string | null;
  order: OrderRef;
  // Cùng một dòng `businessPartners` với `order.partner` (service leftJoin `businessPartners` trên
  // `orders.partner_id`) — backend expose ở cả 2 chỗ; UI đọc field top-level này.
  partner: OrderBusinessPartnerRef | null;
  itemId: string;
  item: ItemRef;
  // Đơn vị tính của sản phẩm — null khi sản phẩm không còn đơn vị (BE leftJoin `units`).
  unit: UnitRef | null;
  quantity: number;
  status: ProductionJobStatus;
  startedBy: string | null;
  startedAt: string | null;
  // Lần cuối BOM/công đoạn/vật tư được chụp từ sản phẩm; null = Job cũ chưa snapshot.
  snapshotLoadedAt: string | null;
  // Lần cuối vật tư của Job bị sửa tay; null = nguyên bản từ sản phẩm.
  snapshotEditedAt: string | null;
  // Thêm 2026-08-25 — từng ghi bởi `POST .../approve-operations` (route đó đã xoá 2026-09-03,
  // bỏ bước duyệt công đoạn riêng). Giữ lại cho dữ liệu cũ, không còn route nào ghi và không
  // còn gate nào đọc — `PATCH .../operations/:operationId` mở ngay khi Job `IN_PROGRESS`.
  operationsApprovedBy: string | null;
  operationsApprovedAt: string | null;
  // SL thành phẩm đã hoàn thành ở công đoạn cuối mà chưa xin OQC (OQC theo lô một phần) — bằng 0
  // thì nút "Yêu cầu OQC" ở ProductionJobHeaderActions.tsx khoá lại; BE chặn SL lô vượt số này (E198).
  oqcRequestableQuantity: number;
  // Drawings/documents attached to the product revision this Job builds.
  productFiles: ItemFile[];
  createdAt: string;
  updatedAt: string;
};

/** Mirrors `GET /production-execution/jobs/:productionJobId` — `ProductionJobDetail` plus the
 *  FG item's image, so the "Thực hiện sản xuất" screen needs no separate `GET /items/:id`. */
export type ProductionExecutionJobDetail = ProductionJobDetail & {
  image: FileResource | null;
};

/** Mirrors the backend's ProductionJobBomOperationRes, nested in ProductionJobBomItem below —
 *  the as-used operations snapshot copied from the product steps onto a single node at Job `start`
 *  time (`production_job_operations`) — not LSX approval; a `PENDING` Job has no rows here yet
 *  (`docs/decisions/job-snapshot-at-start.md` backend). `code`/`name`/`type`/`sortOrder`/`note`/
 *  `operationId` stay frozen; `completedQuantity`/`rejectedQuantity`/`completedDate` are editable
 *  via `POST /production-execution/operations/:jobOperationId/reports` — accumulates
 *  (doesn't overwrite), only runs once the Job is `IN_PROGRESS` (E087 otherwise, see
 *  ProductionJobDetail). `completedDate` is caller-supplied (the date the report names), set once
 *  `completedQuantity` (pass count only, NG doesn't count) reaches the parent node's planned
 *  quantity — never auto-cleared afterwards on the in-house path (only an OS-IN cancel can pull an
 *  OUTSOURCE row's `completedQuantity` back down). `dueDate` is the one other editable field — a
 *  planning deadline, set/overwritten (not accumulated) via
 *  `PATCH /production-jobs/:jobId/operations/:jobOperationId/due-date`, allowed on OUTSOURCE rows
 *  too (unlike the report route). `plannedQuantity` is the parent BOM node's planned quantity
 *  (cumulative BOM ratio × Job quantity), frozen at `start` — same value on every operation of the
 *  same node; it's also the cap `completedQuantity` alone is checked against server-side (E256) —
 *  `rejectedQuantity` is uncapped. */
export type ProductionJobOperation = {
  id: string;
  operationId: string | null;
  code: string;
  name: string;
  type: OperationType;
  sortOrder: number;
  note: string | null;
  nextOperationName: string | null;
  /** Job đang sản xuất, công đoạn chưa xong và mọi bước đứng trước (nếu có) đã xong. */
  isReady: boolean;
  plannedQuantity: number;
  /** Input level of the NG-threshold rule (what the previous step passed on, or planned + NG % for
   *  the first step); null on a legacy Job, which keeps the old plan-based rule. */
  inputQuantity: number | null;
  completedQuantity: number;
  rejectedQuantity: number;
  completedDate: string | null;
  lastReportedAt: string | null;
  /** Set when the operation was closed by hand while `completedQuantity` was still below plan. */
  manualClosedAt: string | null;
  manualClosedBy: ProductionJobOperationUserRef | null;
  manualCloseReason: string | null;
  /** Max NG the production order allows for this operation; null when the order sets none. */
  allowedRejectedQuantity: number | null;
  /** NG went past the allowance — a warning only, reports are never blocked. */
  isRejectedOverAllowance: boolean;
  dueDate: string | null;
  createdAt: string;
};

/** Mirrors the backend's `UserRefRes`, nested on `manualClosedBy`. */
export type ProductionJobOperationUserRef = {
  id: string;
  code: string;
  fullName: string;
};

/** Mirrors the backend's `ProductionJobBomItemType`: `FG` is the Job product's own assembly
 *  steps (always last in "Công đoạn sản xuất"), `PRODUCT` a nested product from its BOM, `SUPPLY` a
 *  supply. `COMPONENT` only appears on Jobs snapshotted before nested products replaced Parts. */
export type ProductionJobBomItemType =
  | 'FG'
  | 'PRODUCT'
  | 'COMPONENT'
  | 'SUPPLY';

/** Mirrors the backend's ProductionJobBomItemRes (`GET /production-jobs/:jobId/operations`,
 *  a plain array, not paginated) — "Công đoạn sản xuất" tab: every node of the Job snapshot that
 *  has at least one operation, each carrying its own `operations[]` (server-grouped), flat (no
 *  parent link). `itemId` opens a nested product; it is null on old `COMPONENT` nodes, and
 *  `revision` is null there too. */
export type ProductionJobBomItem = {
  id: string;
  itemId: string | null;
  code: string;
  revision: string | null;
  name: string;
  itemType: ProductionJobBomItemType;
  image: FileResource | null;
  operations: ProductionJobOperation[];
};

/** Một cặp "node × công đoạn" cho dialog nhập báo cáo — dùng bởi cả bảng "DANH SÁCH COMPONENT"
 *  (màn "Thực hiện sản xuất") lẫn bảng "Công đoạn sản xuất" (chi tiết Job). Không mirror DTO
 *  nào: cả 2 màn tự ghép từ `GET /production-jobs/:jobId/operations` (BE nhóm sẵn theo BOM
 *  item). */
export type JobOperationReportRow = {
  bomItem: ProductionJobBomItem;
  operation: ProductionJobOperation;
};

/** Mirrors the backend's ProductionJobItemRes, nested in ProductionJobIssue below — a snapshot
 *  text ref off the shared dimension table `production_job_items` (no `id`; identity is the
 *  content triple `(itemId, code, name)`, see docs/domains/production.md). */
export type ProductionJobIssueItemRef = {
  code: string;
  name: string;
};

/** Mirrors the backend's ProductionJobUnitRes, nested in ProductionJobIssue below — same
 *  snapshot-dimension idiom as ProductionJobIssueItemRef above, off `production_job_units`. */
export type ProductionJobIssueUnitRef = {
  code: string;
  name: string;
};

/** Mirrors the backend's ProductionJobIssueUsageRes: one place in the Job's BOM snapshot that uses
 *  the supply. `operationName` is null on older jobs whose lines had no step. */
export type ProductionJobIssueUsage = {
  id: string;
  productCode: string;
  productRevision: string | null;
  operationName: string | null;
  plannedQuantity: number;
  suppliedBy: SuppliedByParty | null;
};

/** Mirrors the backend's ProductionJobIssueRes (`GET /production-jobs/:jobId/bom`, paginated,
 *  `q` filters `item.code`/`item.name`) — "BOM vật tư" tab: the Job's supply demand, read off
 *  `production_job_issues` joined to the two shared dimension tables. Despite the route's name
 *  (`.../bom`), this is NOT the BOM tree — the tree has no read route at all (see
 *  ProductionJobOperation's doc comment and docs/domains/production.md, "Common mistakes" #15).
 *  `requiredQty` is BOM demand exploded through every enclosing product × SL Job, computed once
 *  at LSX approval (BUG-086 fix, 2026-08-26) — same concept as ItemIssue.requiredQty in
 *  item.type.ts, different seed (SL Job here vs. 1 unit of the root item there). `id` is the
 *  Job's own line id (PATCH/DELETE `.../bom/:issueId`). No `itemId`/`unitQty` on this DTO. */
export type ProductionJobIssue = {
  id: string;
  item: ProductionJobIssueItemRef;
  unit: ProductionJobIssueUnitRef;
  image: FileResource | null;
  // Live stock figures (not a snapshot): `onHand` = tồn thực tế mọi kho, `availableQuantity` = cùng
  // công thức "Khả dụng" của màn Tồn kho vật tư, có thể âm.
  onHand: number;
  availableQuantity: number;
  requiredQty: number;
  issuedQuantity: number;
  remainingQuantity: number;
  // Empty for a supply added by hand on the Job.
  usages: ProductionJobIssueUsage[];
};

/** Mirrors the backend's UserRefRes nested in ProductionJobNoteRes. */
export type ProductionJobNoteCreator = {
  id: string;
  code: string;
  fullName: string;
};

/** Mirrors the backend's ProductionJobNoteRes (`GET /production-jobs/:jobId/notes`,
 *  paginated, sorted asc(createdAt) — a free-form conversation feed, not an audit log). */
export type ProductionJobNote = {
  id: string;
  content: string;
  creator: ProductionJobNoteCreator | null;
  createdAt: string;
};

/** Mirrors the backend's `production_job_logs.action` — cố ý không trùng tên
 *  `ProductionJobStatus` (`CREATED`/`STARTED` thay cho `PENDING`/`IN_PROGRESS`). Chỉ 2 giá trị đó
 *  là hành động của người dùng; 3 giá trị còn lại là mốc chuyển tự động, không có actor. */
export enum ProductionJobLogAction {
  CREATED = 'CREATED',
  STARTED = 'STARTED',
  WAITING_QC = 'WAITING_QC',
  WAITING_DELIVERY = 'WAITING_DELIVERY',
  COMPLETED = 'COMPLETED',
  ITEMS_EDITED = 'ITEMS_EDITED',
  OPERATION_CLOSED = 'OPERATION_CLOSED',
  OPERATION_REOPENED = 'OPERATION_REOPENED',
  SUSPENDED = 'SUSPENDED',
  RESUMED = 'RESUMED',
}

// Động từ mô tả hành động vừa xảy ra — khác `productionJobStatusLabels` phía trên (danh từ trạng
// thái hiện tại), cùng tinh thần `productionOrderLogActionLabels`.
export const productionJobLogActionLabels: Record<
  ProductionJobLogAction,
  string
> = {
  [ProductionJobLogAction.CREATED]: 'Tạo Job',
  [ProductionJobLogAction.STARTED]: 'Bắt đầu SX',
  [ProductionJobLogAction.WAITING_QC]: 'Yêu cầu QC',
  [ProductionJobLogAction.WAITING_DELIVERY]: 'Chuyển chờ giao hàng',
  [ProductionJobLogAction.COMPLETED]: 'Hoàn thành Job',
  [ProductionJobLogAction.ITEMS_EDITED]: 'Sửa vật tư',
  [ProductionJobLogAction.OPERATION_CLOSED]: 'Đóng công đoạn',
  [ProductionJobLogAction.OPERATION_REOPENED]: 'Mở lại công đoạn',
  [ProductionJobLogAction.SUSPENDED]: 'Treo Job',
  [ProductionJobLogAction.RESUMED]: 'Chạy tiếp',
};

/** Mirrors the backend's UserRefRes nested in ProductionJobLogRes. */
export type ProductionJobLogPerformerRef = {
  id: string;
  code: string;
  fullName: string;
};

/** Mirrors the backend's ProductionJobLogRes (`GET /production-jobs/:jobId/logs`, paginated,
 *  sorted desc(createdAt) — audit log thật, khác `ProductionJobNote` (hội thoại tự do, asc)).
 *  `content` là câu tiếng Việt dựng sẵn ở backend lúc ghi — không tự suy diễn/dựng câu ở đây.
 *  `performerBy` NULL nghĩa là mốc tự động (không có actor), không phải user bị xoá. */
export type ProductionJobLog = {
  id: string;
  action: ProductionJobLogAction;
  content: string;
  performerBy: ProductionJobLogPerformerRef | null;
  createdAt: string;
};

/** Mirrors `GET /production-execution/operations` — một dòng / công đoạn có ít nhất 1 Job khớp
 *  filter, dùng để dựng dãy thẻ "CHỌN CÔNG ĐOẠN". Các `*JobCount` đếm số Job phân biệt, không phải số
 *  dòng (Job × node). */
export type ProductionExecutionOperation = {
  operationId: string;
  code: string;
  name: string;
  type: OperationType;
  /** Số Job còn công đoạn này chưa xong (`operationStatus` khác DONE) — về 0 khi mọi Job đã xong công đoạn. */
  remainingJobCount: number;
  /** Số Job có công đoạn này đang thực hiện (`operationStatus` NOT_DONE) — không tính Job đã xong công đoạn. */
  notDoneJobCount: number;
  /** Số Job có công đoạn này quá hạn chưa xong (`operationStatus` OVERDUE). */
  overdueJobCount: number;
  /** Số công đoạn của các node đã sẵn sàng làm ở công đoạn này — không phụ thuộc bộ lọc của màn. */
  waitingPartCount: number;
  /** Công đoạn nhiều chi tiết sẵn sàng nhất (> 0); tối đa một thẻ — màn mở mặc định vào thẻ này. */
  isBusiest: boolean;
};

export const productionOperationProgressStatusOrder = [
  'OVERDUE',
  'NOT_DONE',
  'DONE',
  'NOT_STARTED',
] as const;

/** Trạng thái tiến độ của MỘT công đoạn trên MỘT Job — gộp qua mọi part của Job có công đoạn đó
 *  (`ProductionJobByOperation.operationStatus` bên dưới). Khác `OperationProgressStatus` cục bộ
 *  của `ProductionJobOperationsTable.tsx` (trạng thái một dòng công đoạn/part đơn lẻ, nhãn khác:
 *  "Chưa bắt đầu"/"Đang thực hiện"/"Hoàn thành") — đây là mức Job, các nhãn trong khung "GHI
 *  CHÚ" của màn "Thực hiện sản xuất". */
export type ProductionOperationProgressStatus =
  (typeof productionOperationProgressStatusOrder)[number];

export const productionOperationProgressStatusLabels: Record<
  ProductionOperationProgressStatus,
  string
> = {
  OVERDUE: 'Quá hạn',
  NOT_STARTED: 'Chưa bắt đầu',
  NOT_DONE: 'Đang thực hiện',
  DONE: 'Hoàn thành',
};

// Ngưỡng đằng sau badge "Trạng thái" — dùng cho khung "GHI CHÚ" của màn Thực hiện sản xuất.
export const productionOperationProgressStatusDescriptions: Record<
  ProductionOperationProgressStatus,
  string
> = {
  OVERDUE: 'Chưa hoàn thành và đã qua hạn hoàn thành của công đoạn.',
  NOT_DONE: 'Job đang sản xuất, công đoạn chưa đủ định mức.',
  DONE: 'Đã đủ số lượng theo định mức.',
  NOT_STARTED: 'Chưa có báo cáo nào và Job chưa ở trạng thái đang sản xuất.',
};

export const productionOperationProgressStatusBadgeClassNames: Record<
  ProductionOperationProgressStatus,
  string
> = {
  OVERDUE: 'bg-destructive/10 text-destructive',
  NOT_STARTED: 'bg-muted text-muted-foreground',
  NOT_DONE: 'bg-info/10 text-info',
  DONE: 'bg-success/10 text-success',
};

// Công đoạn chưa xong có hạn rơi vào hôm nay hoặc trong ngần này ngày tới thì báo vàng.
export const PRODUCTION_OPERATION_DUE_SOON_DAYS = 2;

/** Đúng/trễ hạn của công đoạn đã xong trên một Job — `null` (ở `ProductionJobByOperation`) khi
 *  chưa xong hoặc không có hạn hoàn thành để so. */
export type ProductionOperationEvaluation = 'ON_TIME' | 'LATE';

export const productionOperationEvaluationLabels: Record<
  ProductionOperationEvaluation,
  string
> = {
  ON_TIME: 'Đúng hạn',
  LATE: 'Trễ',
};

/** Mirrors `GET /production-execution/jobs` — một dòng / (Job × công đoạn), số lượng gộp (SUM)
 *  qua mọi part của Job có công đoạn đó. Nguồn cho bảng "DANH SÁCH CÔNG VIỆC" của màn "Thực hiện
 *  sản xuất". */
export type ProductionJobByOperation = {
  jobId: string;
  jobCode: string;
  /** Công đoạn của dòng này — bằng công đoạn đang chọn, hoặc từng công đoạn khi xem "Tất cả". */
  operationId: string;
  operationCode: string;
  operationName: string;
  orderCode: string;
  buyerPoNo: string | null;
  // LSX phụ từ NCR: REWORK (sửa chữa) / REMAKE (làm mới); null = Job từ LSX đơn hàng.
  ncrAction: NcrProductionAction | null;
  item: { code: string; name: string; revision: string };
  image: FileResource | null;
  quantity: number;
  orderDate: string;
  dueDate: string | null;
  jobStatus: ProductionJobStatus;
  /** Hạn hoàn thành công đoạn đang chọn — muộn nhất qua mọi node; null = chưa đặt hạn. */
  operationDueDate: string | null;
  operationStatus: ProductionOperationProgressStatus;
  operationEvaluation: ProductionOperationEvaluation | null;
  /** Số chi tiết của Job đã sẵn sàng làm ở công đoạn của dòng này. */
  waitingPartCount: number;
};

/** Mirrors `GET /production-execution/jobs/:productionJobId/reports` — một dòng nhật ký báo cáo sản lượng
 *  hoàn thành/không đạt của công đoạn kèm người báo và ảnh minh chứng. */
export type ProductionExecutionReport = {
  id: string;
  productionJobOperationId: string;
  operation: { code: string; name: string };
  bomItem: { id: string; code: string; name: string };
  completedQuantityDelta: number;
  rejectedQuantityDelta: number;
  note: string | null;
  createdAt: string;
  creator: {
    id: string;
    code: string;
    fullName: string;
  } | null;
  files: FileResource[];
};

/** Mirrors `GET /production-jobs/:productionJobId/operations/plan` — danh sách các nhóm công đoạn
 *  độc nhất trong một Job để lập kế hoạch sản xuất (Leadtime và hạn hoàn thành). */
export type ProductionJobPlanGroupOperation = {
  key: string;
  code: string;
  name: string;
  bomItemCodes: string[];
  operationIds: string[];
  sortOrder: number;
  // Cấp BOM sâu nhất có công đoạn này (0 = thành phẩm) — cấp sâu hơn phải xong trước.
  level: number;
  dueDate: string | null;
};
