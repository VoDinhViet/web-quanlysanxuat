import type { FileResource } from '@/lib/types/file.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';
import type { UserRef } from '@/lib/types/user.type';

export enum InventoryDocumentStatus {
  DRAFT = 'DRAFT',
  POSTED = 'POSTED',
  CANCELLED = 'CANCELLED',
}

export const inventoryDocumentStatusLabels: Record<
  InventoryDocumentStatus,
  string
> = {
  [InventoryDocumentStatus.DRAFT]: 'Chờ xuất',
  [InventoryDocumentStatus.POSTED]: 'Đã xuất',
  [InventoryDocumentStatus.CANCELLED]: 'Đã huỷ',
};

export type SupplierReturn = {
  id: string;
  code: string;
  itemCode: string;
  itemName: string;
  item: {
    id: string;
    code: string;
    name: string;
    unit: UnitRef;
  } | null;
  quantity: number;
  supplier: SupplierRef;
  purchaseOrder: { id: string; code: string } | null;
  inventoryReceipt: { id: string; code: string } | null;
  iqc: { id: string; code: string } | null;
  status: InventoryDocumentStatus;
  returnDate: string;
  createdAt: string;
};

export type SupplierReturnDetail = SupplierReturn & {
  note: string | null;
  posterBy: UserRef | null;
  postedAt: string | null;
  returnReason: string | null;
  postNote: string | null;
  files: FileResource[];
};
