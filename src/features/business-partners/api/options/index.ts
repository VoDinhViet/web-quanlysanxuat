// Every read in this feature — one queryOptions factory per file. Query key convention
// (see .claude/rules/architecture.md): `["business-partners"]` is the feature root, so
// `invalidateQueries({ queryKey: ["business-partners"] })` after a write refreshes the list + the
// options dropdown in one call.

export { businessPartnerQueryOptions } from '@/features/business-partners/api/options/business-partner.options';
export { businessPartnerOptionsQueryOptions } from '@/features/business-partners/api/options/business-partner-options.options';
export { businessPartnersQueryOptions } from '@/features/business-partners/api/options/business-partners.options';
export { partnerGroupOptionsQueryOptions } from '@/features/business-partners/api/options/partner-group-options.options';
