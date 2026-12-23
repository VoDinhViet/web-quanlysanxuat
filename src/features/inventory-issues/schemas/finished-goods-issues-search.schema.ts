import { inventoryIssuesSearchSchema } from '@/features/inventory-issues/schemas/inventory-issues-search.schema';

export const finishedGoodsIssuesSearchSchema = inventoryIssuesSearchSchema.omit(
  {
    issueType: true,
    productionOrderId: true,
    productionJobId: true,
    departmentId: true,
  },
);
