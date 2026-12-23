import type { ProductionJobStatus } from '@/lib/types/production-job.type';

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

export type ReportAlerts = {
  jobDueDate: number;
  outsourcingOrderDueDate: number;
  upcomingDeliveries: number;
};

export type JobDueDate = {
  id: string;
  code: string;
  orderCode: string;
  dueDate: string;
  status: ProductionJobStatus;
};

export type OutsourcingOrderDueDate = {
  id: string;
  code: string;
  supplierName: string;
  expectedReturnDate: string;
};

export type QcPassRatePoint = {
  date: string;
  iqcPassRate: number | null;
  oqcPassRate: number | null;
};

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
  productionOperationsWaiting: number;
};

export type ProductionProgress = {
  total: number;
  breakdown: Array<{
    status: ProductionJobStatus;
    count: number;
    percent: number;
  }>;
};
