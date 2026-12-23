import type { FileResource } from '@/lib/types/file.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import { InventoryDocumentStatus } from '@/lib/types/supplier-return.type';
import type { UnitRef } from '@/lib/types/unit.type';
import type { UserRef } from '@/lib/types/user.type';

export { InventoryDocumentStatus };

export const outsourcingReceiptStatusLabels: Record<
  InventoryDocumentStatus,
  string
> = {
  [InventoryDocumentStatus.DRAFT]: 'Chờ nhận',
  [InventoryDocumentStatus.POSTED]: 'Đã nhận',
  [InventoryDocumentStatus.CANCELLED]: 'Đã huỷ',
};

export const outsourcingReceiptStatusDescriptions: Record<
  InventoryDocumentStatus,
  string
> = {
  [InventoryDocumentStatus.DRAFT]: 'Phiếu chưa xác nhận nhận hàng.',
  [InventoryDocumentStatus.POSTED]: 'Đã xác nhận nhận hàng.',
  [InventoryDocumentStatus.CANCELLED]: 'Phiếu đã bị hủy.',
};

export type OutsourcingReceiptItem = {
  id: string;
  outsourcingOrder: {
    id: string;
    code: string;
    status: InventoryDocumentStatus;
    sendDate: string;
  };
  itemCode: string;
  itemName: string;
  item: { id: string; code: string; name: string } | null;
  unit: UnitRef | null;
  image: FileResource | null;
  operationCode: string;
  operationName: string;
  quantity: number;
  returnedQuantity: number;
  weight: number | null;
  area: number | null;
  note: string | null;
};

export type OutsourcingReceipt = {
  id: string;
  code: string;
  supplier: SupplierRef;
  receiptDate: string;
  requiresIqc: boolean;
  status: InventoryDocumentStatus;
  note: string | null;
  creatorBy: UserRef | null;
  totalQuantity: number;
  returnedQuantity: number;
  createdAt: string;
  updatedAt: string;
};

export type OutsourcingReceiptDetail = {
  id: string;
  code: string;
  supplier: SupplierRef;
  receiptDate: string;
  requiresIqc: boolean;
  status: InventoryDocumentStatus;
  note: string | null;
  creatorBy: UserRef | null;
  createdAt: string;
  updatedAt: string;
  posterBy: UserRef | null;
  postedAt: string | null;
};

export type PendingOrderItem = {
  id: string;
  outsourcingOrder: { id: string; code: string; sendDate: string };
  supplier: { id: string; name: string };
  jobCode: string | null;
  itemCode: string;
  itemName: string;
  item: { code: string; name: string } | null;
  unit: { name: string } | null;
  image: FileResource | null;
  operationCode: string;
  operationName: string;
  quantity: number;
  receivedQuantity: number;
  weight: number | null;
  area: number | null;
};
