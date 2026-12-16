// Every read in this feature — one queryOptions factory per file. Query key convention (see
// .claude/rules/architecture.md): ["reports"] is the feature root, so
// invalidateQueries({ queryKey: ["reports"] }) refreshes the whole feature.

export { jobDueDateQueryOptions } from '@/features/reports/api/options/job-due-date.options';
export { outsourcingOrderDueDateQueryOptions } from '@/features/reports/api/options/outsourcing-order-due-date.options';
export { pendingApprovalsQueryOptions } from '@/features/reports/api/options/pending-approvals.options';
export type { ProductionProgressParams } from '@/features/reports/api/options/production-progress.options';
export { productionProgressQueryOptions } from '@/features/reports/api/options/production-progress.options';
export { qcPassRateQueryOptions } from '@/features/reports/api/options/qc-pass-rate.options';
export { reportAlertsQueryOptions } from '@/features/reports/api/options/report-alerts.options';
export type { ReportStatsParams } from '@/features/reports/api/options/report-stats.options';
export { reportStatsQueryOptions } from '@/features/reports/api/options/report-stats.options';
