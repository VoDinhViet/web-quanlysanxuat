import type { SuppliedByParty } from '@/lib/types/bom-line.type';
import type { FileResource } from '@/lib/types/file.type';
import type { ItemFile, ItemRef } from '@/lib/types/item.type';
import type { NcrProductionAction } from '@/lib/types/ncr.type';
import type { OperationType } from '@/lib/types/operation.type';
import type { OrderBusinessPartnerRef, OrderRef } from '@/lib/types/order.type';
import type { UnitRef } from '@/lib/types/unit.type';

export enum ProductionJobStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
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

export type ProductionJobStats = {
  total: number;
  pending: number;
  inProgress: number;
  suspended: number;
  waitingQc: number;
  waitingDelivery: number;
  completed: number;
};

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
  ncrAction: NcrProductionAction | null;
};

export type ProductionJobDetail = {
  id: string;
  code: string;
  productionOrderId: string;
  ncrAction: NcrProductionAction | null;
  ncrId: string | null;
  ncrCode: string | null;
  order: OrderRef;
  partner: OrderBusinessPartnerRef | null;
  itemId: string;
  item: ItemRef;
  unit: UnitRef | null;
  quantity: number;
  status: ProductionJobStatus;
  startedBy: string | null;
  startedAt: string | null;
  snapshotLoadedAt: string | null;
  snapshotEditedAt: string | null;
  operationsApprovedBy: string | null;
  operationsApprovedAt: string | null;
  oqcRequestableQuantity: number;
  productFiles: ItemFile[];
  createdAt: string;
  updatedAt: string;
};

export type ProductionExecutionJobDetail = ProductionJobDetail & {
  image: FileResource | null;
};

export type ProductionJobOperation = {
  id: string;
  operationId: string | null;
  code: string;
  name: string;
  type: OperationType;
  sortOrder: number;
  note: string | null;
  nextOperationName: string | null;
  isReady: boolean;
  isAssemblyBlocked: boolean;
  plannedQuantity: number;
  inputQuantity: number | null;
  completedQuantity: number;
  rejectedQuantity: number;
  completedDate: string | null;
  lastReportedAt: string | null;
  manualClosedAt: string | null;
  manualClosedBy: ProductionJobOperationUserRef | null;
  manualCloseReason: string | null;
  allowedRejectedQuantity: number | null;
  isRejectedOverAllowance: boolean;
  dueDate: string | null;
  createdAt: string;
};

export type ProductionJobOperationUserRef = {
  id: string;
  code: string;
  fullName: string;
};

export type ProductionJobBomItemType =
  | 'FG'
  | 'PRODUCT'
  | 'COMPONENT'
  | 'SUPPLY';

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

export type JobOperationReportRow = {
  bomItem: ProductionJobBomItem;
  operation: ProductionJobOperation;
};

export type ProductionJobIssueItemRef = {
  code: string;
  name: string;
};

export type ProductionJobIssueUnitRef = {
  code: string;
  name: string;
};

export type ProductionJobIssueUsage = {
  id: string;
  productCode: string;
  productRevision: string | null;
  operationName: string | null;
  plannedQuantity: number;
  suppliedBy: SuppliedByParty | null;
};

export type ProductionJobIssue = {
  id: string;
  item: ProductionJobIssueItemRef;
  unit: ProductionJobIssueUnitRef;
  image: FileResource | null;
  onHand: number;
  availableQuantity: number;
  requiredQty: number;
  issuedQuantity: number;
  remainingQuantity: number;
  usages: ProductionJobIssueUsage[];
};

export type ProductionJobNoteCreator = {
  id: string;
  code: string;
  fullName: string;
};

export type ProductionJobNote = {
  id: string;
  content: string;
  creator: ProductionJobNoteCreator | null;
  createdAt: string;
};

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

export type ProductionJobLogPerformerRef = {
  id: string;
  code: string;
  fullName: string;
};

export type ProductionJobLog = {
  id: string;
  action: ProductionJobLogAction;
  content: string;
  performerBy: ProductionJobLogPerformerRef | null;
  createdAt: string;
};

export type ProductionExecutionOperation = {
  operationId: string;
  code: string;
  name: string;
  type: OperationType;
  remainingJobCount: number;
  notDoneJobCount: number;
  overdueJobCount: number;
  waitingPartCount: number;
  isBusiest: boolean;
};

export const productionOperationProgressStatusOrder = [
  'OVERDUE',
  'NOT_DONE',
  'DONE',
  'NOT_STARTED',
] as const;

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

export const PRODUCTION_OPERATION_DUE_SOON_DAYS = 2;

export type ProductionOperationEvaluation = 'ON_TIME' | 'LATE';

export const productionOperationEvaluationLabels: Record<
  ProductionOperationEvaluation,
  string
> = {
  ON_TIME: 'Đúng hạn',
  LATE: 'Trễ',
};

export type ProductionJobByOperation = {
  jobId: string;
  jobCode: string;
  operationId: string;
  operationCode: string;
  operationName: string;
  orderCode: string;
  buyerPoNo: string | null;
  ncrAction: NcrProductionAction | null;
  item: { code: string; name: string; revision: string };
  image: FileResource | null;
  quantity: number;
  orderDate: string;
  dueDate: string | null;
  jobStatus: ProductionJobStatus;
  operationDueDate: string | null;
  operationStatus: ProductionOperationProgressStatus;
  operationEvaluation: ProductionOperationEvaluation | null;
  waitingPartCount: number;
};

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

export type ProductionJobPlanGroupOperation = {
  key: string;
  code: string;
  name: string;
  bomItemCodes: string[];
  operationIds: string[];
  sortOrder: number;
  level: number;
  dueDate: string | null;
};
