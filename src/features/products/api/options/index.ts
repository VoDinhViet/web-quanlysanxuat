// Every read in this feature — one queryOptions factory per file. Query key convention
// (see .claude/rules/architecture.md): `["items"]` is the feature root, so
// `invalidateQueries({ queryKey: ["items"] })` after a write refreshes list + detail + the
// options dropdown in one call.

export { bomLinesQueryOptions } from '@/features/products/api/options/bom-lines.options';
export { itemQueryOptions } from '@/features/products/api/options/item.options';
export { itemDeleteBlockersQueryOptions } from '@/features/products/api/options/item-delete-blockers.options';
export { itemIssuesQueryOptions } from '@/features/products/api/options/item-issues.options';
export { itemOptionsQueryOptions } from '@/features/products/api/options/item-options.options';
export { itemsQueryOptions } from '@/features/products/api/options/items.options';
export { productOperationsQueryOptions } from '@/features/products/api/options/product-operations.options';
export { productsUsingItemQueryOptions } from '@/features/products/api/options/products-using-item.options';
