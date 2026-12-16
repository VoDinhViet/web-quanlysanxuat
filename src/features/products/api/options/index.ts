// Every read in this feature — one queryOptions factory per file. Query key convention
// (see .claude/rules/architecture.md): `["items"]` is the feature root, so
// `invalidateQueries({ queryKey: ["items"] })` after a write refreshes list + detail + the
// options dropdown in one call.

export { bomItemOperationsQueryOptions } from '@/features/products/api/options/bom-operations.options';
export { bomItemSuppliesQueryOptions } from '@/features/products/api/options/bom-supplies.options';
export { itemQueryOptions } from '@/features/products/api/options/item.options';
export { itemBomQueryOptions } from '@/features/products/api/options/item-bom.options';
export { itemIssuesQueryOptions } from '@/features/products/api/options/item-issues.options';
export { itemOptionsQueryOptions } from '@/features/products/api/options/item-options.options';
export { itemsQueryOptions } from '@/features/products/api/options/items.options';
export { itemOperationsQueryOptions } from '@/features/products/api/options/routing-operations.options';
