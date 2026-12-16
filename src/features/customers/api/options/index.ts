// Every read in this feature — one queryOptions factory per file. Query key convention
// (see .claude/rules/architecture.md): `["customers"]` is the feature root, so
// `invalidateQueries({ queryKey: ["customers"] })` after a write refreshes the list + the
// options dropdown in one call.

export { customerQueryOptions } from '@/features/customers/api/options/customer.options';
export { customerGroupOptionsQueryOptions } from '@/features/customers/api/options/customer-group-options.options';
export { customerOptionsQueryOptions } from '@/features/customers/api/options/customer-options.options';
export { customersQueryOptions } from '@/features/customers/api/options/customers.options';
