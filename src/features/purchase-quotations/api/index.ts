// Public surface for other features: the only thing another feature may
// import from `purchase-quotations` (see .claude/rules/architecture.md's cross-feature
// import rule) — never reach into `api/server-functions/` or
// `api/options/` directly.
export {
  purchaseQuotationComparisonQueryOptions,
  purchaseQuotationQueryOptions,
  purchaseQuotationsQueryOptions,
} from '@/features/purchase-quotations/api/options';
