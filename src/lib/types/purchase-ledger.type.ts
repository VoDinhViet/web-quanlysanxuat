import type { FileResource } from '@/lib/types/file.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';

export const PurchaseLedgerStatus = {
  WAITING_TO_PURCHASE: 'WAITING_TO_PURCHASE',
  QUOTING: 'QUOTING',
  ORDERED: 'ORDERED',
  RECEIVING: 'RECEIVING',
  COMPLETED: 'COMPLETED',
} as const;

export type PurchaseLedgerStatus =
  (typeof PurchaseLedgerStatus)[keyof typeof PurchaseLedgerStatus];

export const purchaseLedgerStatusLabels: Record<PurchaseLedgerStatus, string> =
  {
    [PurchaseLedgerStatus.WAITING_TO_PURCHASE]: 'Chờ mua',
    [PurchaseLedgerStatus.QUOTING]: 'Đang báo giá',
    [PurchaseLedgerStatus.ORDERED]: 'Đã đặt hàng',
    [PurchaseLedgerStatus.RECEIVING]: 'Nhập một phần',
    [PurchaseLedgerStatus.COMPLETED]: 'Hoàn tất',
  };

export const purchaseLedgerStatusDescriptions: Record<
  PurchaseLedgerStatus,
  string
> = {
  [PurchaseLedgerStatus.WAITING_TO_PURCHASE]: 'Chưa có báo giá, chưa có PO',
  [PurchaseLedgerStatus.QUOTING]: 'Có báo giá, chưa có PO',
  [PurchaseLedgerStatus.ORDERED]: 'Đã đặt, chưa nhập',
  [PurchaseLedgerStatus.RECEIVING]: 'Đã nhập một phần',
  [PurchaseLedgerStatus.COMPLETED]: 'Đã nhập đủ',
};

export const PurchaseLedgerWarning = {
  NO_PO: 'NO_PO',
  URGENT: 'URGENT',
} as const;

export type PurchaseLedgerWarning =
  (typeof PurchaseLedgerWarning)[keyof typeof PurchaseLedgerWarning];

export const purchaseLedgerWarningLabels: Record<
  PurchaseLedgerWarning,
  string
> = {
  [PurchaseLedgerWarning.NO_PO]: 'Chưa tạo PO',
  [PurchaseLedgerWarning.URGENT]: 'Cần xử lý gấp',
};

export const purchaseLedgerWarningDescriptions: Record<
  PurchaseLedgerWarning,
  string
> = {
  [PurchaseLedgerWarning.NO_PO]:
    'PR đã duyệt, SL đặt mua = 0, quá 1 ngày kể từ ngày tạo PR',
  [PurchaseLedgerWarning.URGENT]:
    'Còn dưới 1 ngày đến ngày cần mà vẫn chưa hoàn tất',
};

export type PurchaseLedgerPurchaseRequestRef = {
  id: string;
  code: string;
};

export type PurchaseLedgerProductionOrderRef = {
  id: string;
  code: string | null;
};

export type PurchaseLedgerApiRow = {
  id: string;
  purchaseRequest: PurchaseLedgerPurchaseRequestRef;
  item: ItemRef;
  image: FileResource | null;
  unit: UnitRef;
  productionOrder: PurchaseLedgerProductionOrderRef | null;
  supplier: SupplierRef | null;
  note: string | null;
  buyerPoNo: string | null;
  requestNote: string | null;
  quantity: number;
  quotedQuantity: number;
  orderedQuantity: number;
  receivedQuantity: number;
  createdAt: string;
  neededDate: string;
  status: PurchaseLedgerStatus;
};

export type PurchaseLedgerRow = PurchaseLedgerApiRow & {
  warnings: PurchaseLedgerWarning[];
};
