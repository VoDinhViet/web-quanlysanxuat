import type {
  ProductionJobBomItem,
  ProductionJobOperation,
} from '@/lib/types/production-job.type';

export type PartRow = {
  bomItem: ProductionJobBomItem;
  operation: ProductionJobOperation;
};

export function buildPartRows(groups: ProductionJobBomItem[]): PartRow[] {
  return groups.flatMap((bomItem) =>
    bomItem.operations.map((operation) => ({ bomItem, operation })),
  );
}

export function resolveLatestDueDate(rows: PartRow[]): string | null {
  return rows.reduce<string | null>((latest, { operation }) => {
    if (operation.dueDate === null) return latest;
    return latest === null || operation.dueDate > latest
      ? operation.dueDate
      : latest;
  }, null);
}

export function isAllPartsCompleted(rows: PartRow[]): boolean {
  return (
    rows.length > 0 &&
    rows.every(({ operation }) => operation.completedDate !== null)
  );
}
