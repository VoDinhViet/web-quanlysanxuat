// Every read in this feature — one queryOptions factory per file. Query key convention
// (see .claude/rules/architecture.md): `["production-jobs"]` is the feature root, so
// `invalidateQueries({ queryKey: ["production-jobs"] })` refreshes the whole feature.

export { productionJobQueryOptions } from '@/features/production-jobs/api/options/production-job.options';
export { productionJobBomQueryOptions } from '@/features/production-jobs/api/options/production-job-bom.options';
export { productionJobLogsQueryOptions } from '@/features/production-jobs/api/options/production-job-logs.options';
export {
  productionJobNotesPageLimit,
  productionJobNotesQueryOptions,
} from '@/features/production-jobs/api/options/production-job-notes.options';
export { productionJobOperationsQueryOptions } from '@/features/production-jobs/api/options/production-job-operations.options';
export { productionJobOptionsQueryOptions } from '@/features/production-jobs/api/options/production-job-options.options';
export { productionJobPlanGroupOperationsQueryOptions } from '@/features/production-jobs/api/options/production-job-plan-group-operations.options';
export { productionJobStatsQueryOptions } from '@/features/production-jobs/api/options/production-job-stats.options';
export { productionJobsQueryOptions } from '@/features/production-jobs/api/options/production-jobs.options';
