import type { SuppliedByParty } from '@/lib/types/bom-line.type';
import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { Currency } from '@/lib/types/order.type';
import type { StockQualityStatus } from '@/lib/types/stock-quality.type';
import type { SupplierRef } from '@/lib/types/supplier.type';
import type { UnitRef } from '@/lib/types/unit.type';

export const InventoryReceiptStatus = {
  DRAFT: 'DRAFT',
  PENDING_RECEIPT: 'PENDING_RECEIPT',
  PENDING_IQC: 'PENDING_IQC',
  IQC_COMPLETED: 'IQC_COMPLETED',
  POSTED: 'POSTED',
  CANCELLED: 'CANCELLED',
} as const;

export type InventoryReceiptStatus =
  (typeof InventoryReceiptStatus)[keyof typeof InventoryReceiptStatus];

export const inventoryReceiptStatusLabels: Record<
  InventoryReceiptStatus,
  string
> = {
  [InventoryReceiptStatus.DRAFT]: 'Nháp',
  [InventoryReceiptStatus.PENDING_RECEIPT]: 'Chờ nhập kho',
  [InventoryReceiptStatus.PENDING_IQC]: 'Chờ IQC',
  [InventoryReceiptStatus.IQC_COMPLETED]: 'Đã xong IQC',
  [InventoryReceiptStatus.POSTED]: 'Đã nhập kho',
  [InventoryReceiptStatus.CANCELLED]: 'Đã huỷ',
};

export const inventoryReceiptStatusDescriptions: Record<
  InventoryReceiptStatus,
  string
> = {
  [InventoryReceiptStatus.DRAFT]: 'Phiếu đang soạn, chưa đụng tồn kho.',
  [InventoryReceiptStatus.PENDING_RECEIPT]:
    'Phiếu đã xác nhận, sẵn sàng để nhập kho.',
  [InventoryReceiptStatus.PENDING_IQC]:
    'Phiếu đã xác nhận và đang chờ kiểm tra chất lượng (IQC).',
  [InventoryReceiptStatus.IQC_COMPLETED]:
    'Mọi phiếu IQC đã hoàn tất, sẵn sàng để nhập kho.',
  [InventoryReceiptStatus.POSTED]:
    'Đã ghi sổ, tồn kho đã cập nhật — phiếu bất biến từ đây.',
  [InventoryReceiptStatus.CANCELLED]: 'Phiếu đã bị huỷ.',
};

export function canUpdateInventoryReceipt(
  status: InventoryReceiptStatus,
): boolean {
  return status === InventoryReceiptStatus.DRAFT;
}

export const ReceiptStockKind = {
  MATERIAL: 'MATERIAL',
  FINISHED_GOODS: 'FINISHED_GOODS',
} as const;

export type ReceiptStockKind =
  (typeof ReceiptStockKind)[keyof typeof ReceiptStockKind];

export const InventoryReceiptType = {
  PURCHASE: 'PURCHASE',
  PRODUCTION: 'PRODUCTION',
  RETURN: 'RETURN',
  OTHER: 'OTHER',
} as const;

export type InventoryReceiptType =
  (typeof InventoryReceiptType)[keyof typeof InventoryReceiptType];

export const inventoryReceiptTypeLabels: Record<InventoryReceiptType, string> =
  {
    [InventoryReceiptType.PURCHASE]: 'Nhập mua hàng',
    [InventoryReceiptType.PRODUCTION]: 'Nhập từ sản xuất',
    [InventoryReceiptType.RETURN]: 'Nhập từ khách hàng',
    [InventoryReceiptType.OTHER]: 'Nhập từ khác',
  };

export type InventoryReceiptItemType = 'SUPPLY' | 'FG';

export const inventoryReceiptItemTypeLabels: Record<
  InventoryReceiptItemType,
  string
> = {
  SUPPLY: 'Vật tư',
  FG: 'Thành phẩm',
};

export function resolveInventoryReceiptItemType(
  receiptType: InventoryReceiptType,
): InventoryReceiptItemType {
  return receiptType === InventoryReceiptType.PRODUCTION ? 'FG' : 'SUPPLY';
}

export type InventoryReceiptUserRef = {
  id: string;
  code: string;
  fullName: string;
};

export type InventoryReceiptPurchaseRequestRef = {
  id: string;
  code: string;
};

export type InventoryReceiptProductionOrderRef = {
  id: string;
  code: string | null;
};

export type InventoryReceiptProductionJobRef = {
  id: string;
  code: string;
};

export type InventoryReceiptPurchaseOrderRef = {
  id: string;
  code: string;
};

export type InventoryReceiptPurchaseOrderItemRef = {
  id: string;
  quantity: number;
  vatPercent: number;
};

export type InventoryReceiptItem = {
  id: string;
  item: ItemRef & { image: FileResource | null };
  unit: UnitRef;
  quantity: number;
  qualityStatus: StockQualityStatus;
  unitPrice: number | null;
  quotationUnit?: string | null;
  quotationQuantity?: number | null;
  orderedQuotationQuantity?: number | null;
  note: string | null;
};

export type InventoryReceiptItemCorrection = {
  id: string;
  quantityDelta: number;
  quotationQuantityDelta: number | null;
  reason: string;
  createdAt: string;
  createdByName: string | null;
};

export type InventoryReceiptItemDetail = InventoryReceiptItem & {
  purchaseOrderItem: InventoryReceiptPurchaseOrderItemRef | null;
  purchaseOrder: InventoryReceiptPurchaseOrderRef | null;
  currency: Currency | null;
  onHand: number;
  bomDemand: number;
  available: number;
  fromStock: number;
  correctionRange?: { min: number; max: number };
  isPaymentLocked?: boolean;
  corrections?: InventoryReceiptItemCorrection[];
  returnedQuantity?: number;
  actualQuantity?: number;
  unbilledQuantity?: number | null;
};

export type InventoryReceipt = {
  id: string;
  code: string;
  receiptType: InventoryReceiptType;
  stockKind: ReceiptStockKind;
  suppliedBy: SuppliedByParty;
  status: InventoryReceiptStatus;
  receiptDate: string;
  billingStatus: ReceiptBillingStatus | null;
  supplier: SupplierRef | null;
  partner: BusinessPartnerRef | null;
  purchaseRequest: InventoryReceiptPurchaseRequestRef | null;
  productionOrder: InventoryReceiptProductionOrderRef | null;
  productionJob: InventoryReceiptProductionJobRef | null;
  purchaseOrders: InventoryReceiptPurchaseOrderRef[];
  note: string | null;
  reason: string | null;
  poOrReason: string | null;
  items: InventoryReceiptItem[];
  posterBy: InventoryReceiptUserRef | null;
  postedAt: string | null;
  creatorBy: InventoryReceiptUserRef | null;
  createdAt: string;
  updatedAt: string;
};

export type InventoryReceiptDetail = Omit<InventoryReceipt, 'items'> & {
  items: InventoryReceiptItemDetail[];
  files: FileResource[];
};

export const ReceiptBillingStatus = {
  UNBILLED: 'UNBILLED',
  PARTIALLY_BILLED: 'PARTIALLY_BILLED',
  BILLED: 'BILLED',
  PAID: 'PAID',
} as const;

export type ReceiptBillingStatus =
  (typeof ReceiptBillingStatus)[keyof typeof ReceiptBillingStatus];

export const receiptBillingStatusLabels: Record<ReceiptBillingStatus, string> =
  {
    [ReceiptBillingStatus.UNBILLED]: 'Chưa đề nghị',
    [ReceiptBillingStatus.PARTIALLY_BILLED]: 'Đề nghị một phần',
    [ReceiptBillingStatus.BILLED]: 'Đã đề nghị',
    [ReceiptBillingStatus.PAID]: 'Đã chi',
  };
