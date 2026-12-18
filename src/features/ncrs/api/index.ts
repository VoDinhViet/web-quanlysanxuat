// Public surface for other features: the only thing another feature may
// import from `ncrs` — never reach into `api/server-functions/` or `api/options/`.
export { ncrsQueryOptions } from '@/features/ncrs/api/options';
// Shared UI (`CreateOperationNcrDialog`) raises an NCR from a Job operation.
export { useCreateNcr } from '@/features/ncrs/api/use-create-ncr';
