// Public surface for other features: the only thing another feature may
// import from `suppliers` (see .claude/rules/architecture.md's cross-feature
// import rule) — never reach into `api/server-functions/` or
// `api/options/` directly.
export {
  supplierOptionsQueryOptions,
  supplierQueryOptions,
  suppliersQueryOptions,
} from '@/features/suppliers/api/options';
export { useGetSupplierOptions } from '@/features/suppliers/api/use-get-supplier-options';
