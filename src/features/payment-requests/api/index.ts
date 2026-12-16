// Public surface for other features: the only thing another feature may
// import from `payment-requests` (see .claude/rules/architecture.md's cross-feature
// import rule) — never reach into `api/server-functions/` or
// `api/options/` directly.
export {
  paymentRequestQueryOptions,
  paymentRequestsQueryOptions,
} from '@/features/payment-requests/api/options';
