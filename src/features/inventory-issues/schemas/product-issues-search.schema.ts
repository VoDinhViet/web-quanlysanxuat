import { inventoryIssuesSearchSchema } from '@/features/inventory-issues/schemas/inventory-issues-search.schema';

export const productIssuesSearchSchema = inventoryIssuesSearchSchema.omit({
  issueType: true,
  productionOrderId: true,
  productionJobId: true,
  departmentId: true,
});
