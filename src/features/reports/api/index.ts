// Public surface for other features: the only thing another feature may
// import from `reports` (see .claude/rules/architecture.md's cross-feature
// import rule) — never reach into `api/server-functions/` directly.

export type {
  ProductionProgressParams,
  ReportStatsParams,
} from '@/features/reports/api/options';
export {
  jobDueDateQueryOptions,
  outsourcingOrderDueDateQueryOptions,
  pendingApprovalsQueryOptions,
  productionProgressQueryOptions,
  qcPassRateQueryOptions,
  reportAlertsQueryOptions,
  reportStatsQueryOptions,
} from '@/features/reports/api/options';
