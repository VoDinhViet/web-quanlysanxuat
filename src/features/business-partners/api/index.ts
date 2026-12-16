// Public surface for other features: the only thing another feature may
// import from `business-partners` (see .claude/rules/architecture.md's cross-feature
// import rule) — never reach into `api/server-functions/` or
// `api/options/` directly.
export {
  businessPartnerOptionsQueryOptions,
  businessPartnerQueryOptions,
  businessPartnersQueryOptions,
} from '@/features/business-partners/api/options';
export { useGetBusinessPartnerOptions } from '@/features/business-partners/api/use-get-business-partner-options';
