import type { FileResource } from '@/lib/types/file.type';
import type { ItemCategoryRef } from '@/lib/types/item-category.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';

export type InventoryStatus = 'NORMAL' | 'WARNING' | 'SHORTAGE';

export const inventoryStatusLabels: Record<InventoryStatus, string> = {
  NORMAL: 'Bình thường',
  WARNING: 'Cảnh báo',
  SHORTAGE: 'Thiếu',
};

export function resolveInventoryStatus(
  available: number,
  minStock: number,
): InventoryStatus {
  if (available < 0) {
    return 'SHORTAGE';
  }
  if (available < minStock) {
    return 'WARNING';
  }
  return 'NORMAL';
}

export type SupplyInventoryItem = {
  id: string;
  code: string;
  name: string;
  unit: UnitRef;
  supplier: SupplierRef | null;
  itemCategory: ItemCategoryRef | null;
  image: Pick<FileResource, 'url' | 'thumbnailUrl'> | null;
  onHand: number;
  reserved: number;
  bomDemand: number;
  available: number;
  minStock: number;
};

export type InventoryImportResult = {
  documents: {
    id: string;
    code: string;
    adjustmentType: 'INCREASE' | 'DECREASE';
    itemCount: number;
  }[];
  unchangedCount: number;
};
