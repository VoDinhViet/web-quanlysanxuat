// Public surface for other features: the only thing another feature may
// import from `customers` (see .claude/rules/architecture.md's cross-feature
// import rule) — never reach into `api/server-functions/` or
// `api/options/` directly.
export { customerOptionsQueryOptions } from "@/features/customers/api/options"
export { customerQueryOptions } from "@/features/customers/api/options"
export { customersQueryOptions } from "@/features/customers/api/options"
export { useGetCustomerOptions } from "@/features/customers/api/use-get-customer-options"
