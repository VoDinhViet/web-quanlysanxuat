import { importSupplyRowSchema } from '@/features/supplies/schemas/import-supply-row.schema';
import type {
  SupplyImportCellErrors,
  SupplyImportKey,
  SupplyImportPreviewRow,
} from '@/lib/types/supply.type';
import { supplyImportFields } from '@/lib/types/supply.type';

function isImportKey(key: PropertyKey): key is SupplyImportKey {
  return supplyImportFields.some((field) => field.key === key);
}

export function getRowErrors(
  row: SupplyImportPreviewRow,
): SupplyImportCellErrors {
  const errors: SupplyImportCellErrors = {};
  const result = importSupplyRowSchema.safeParse(row.values);

  if (!result.success) {
    for (const issue of result.error.issues) {
      const key = issue.path[0];
      if (isImportKey(key)) {
        errors[key] ??= issue.message;
      }
    }
  }

  return errors;
}

export function hasRowErrors(row: SupplyImportPreviewRow): boolean {
  return Object.keys(getRowErrors(row)).length > 0;
}
