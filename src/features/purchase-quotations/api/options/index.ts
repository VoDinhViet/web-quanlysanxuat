// Every read in this feature — one queryOptions factory per file. Query key convention (see
// .claude/rules/architecture.md): ["purchase-quotations"] is the feature root, so
// invalidateQueries({ queryKey: ["purchase-quotations"] }) refreshes the whole feature.

export { purchaseQuotationQueryOptions } from '@/features/purchase-quotations/api/options/purchase-quotation.options';
export { purchaseQuotationComparisonQueryOptions } from '@/features/purchase-quotations/api/options/purchase-quotation-comparison.options';
export { purchaseQuotationLastPurchasesQueryOptions } from '@/features/purchase-quotations/api/options/purchase-quotation-last-purchases.options';
export { purchaseQuotationRelatedNotesQueryOptions } from '@/features/purchase-quotations/api/options/purchase-quotation-related-notes.options';
export { purchaseQuotationsQueryOptions } from '@/features/purchase-quotations/api/options/purchase-quotations.options';
