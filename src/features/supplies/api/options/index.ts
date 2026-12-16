// Every read in this feature — one queryOptions factory per file. Query key convention
// (see .claude/rules/architecture.md): `["supplies"]` is the feature root, so
// `invalidateQueries({ queryKey: ["supplies"] })` after a write refreshes list + detail +
// the options dropdown in one call.
export { suppliesQueryOptions } from '@/features/supplies/api/options/supplies.options';
export { supplyQueryOptions } from '@/features/supplies/api/options/supply.options';
