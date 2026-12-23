import { InventoryIssueType } from '@/lib/types/inventory-issue.type';
import type { InventoryReceiptStatus } from '@/lib/types/inventory-receipt.type';
import { InventoryReceiptType } from '@/lib/types/inventory-receipt.type';
import type { StockQualityStatus } from '@/lib/types/stock-quality.type';
import type { UserRef } from '@/lib/types/user.type';

export type ProductLedgerReceiptRef = {
  id: string;
  code: string;
  status: InventoryReceiptStatus;
  receiptType: InventoryReceiptType;
  receiptDate: string;
};

export type ProductLedgerIssueRef = {
  id: string;
  code: string;
  issueType: InventoryIssueType;
};

export type ProductLedgerJobRef = {
  id: string;
  code: string;
};

export type ProductLedgerOrderRef = {
  id: string;
  code: string;
};

export type ProductLedgerOutboundOrderRef = {
  id: string;
  code: string;
};

export type ProductLedgerEntry = {
  id: string;
  transactionDate: string;
  createdAt: string;
  quantity: number;
  qualityStatus: StockQualityStatus;
  balanceAfter: number;
  inventoryReceipt: ProductLedgerReceiptRef | null;
  inventoryIssue: ProductLedgerIssueRef | null;
  productionJob: ProductLedgerJobRef | null;
  order: ProductLedgerOrderRef | null;
  outboundOrder: ProductLedgerOutboundOrderRef | null;
  note: string | null;
  creatorBy: UserRef | null;
};

export const ProductLedgerMovementType = {
  PRODUCTION_RECEIPT: 'PRODUCTION_RECEIPT',
  PARTNER_RETURN: 'PARTNER_RETURN',
  PURCHASE_RECEIPT: 'PURCHASE_RECEIPT',
  OTHER_RECEIPT: 'OTHER_RECEIPT',
  DELIVERY: 'DELIVERY',
  ADJUSTMENT: 'ADJUSTMENT',
  OTHER_ISSUE: 'OTHER_ISSUE',
  REVERSAL: 'REVERSAL',
} as const;

export type ProductLedgerMovementType =
  (typeof ProductLedgerMovementType)[keyof typeof ProductLedgerMovementType];

export const productLedgerMovementTypeLabels: Record<
  ProductLedgerMovementType,
  string
> = {
  [ProductLedgerMovementType.PRODUCTION_RECEIPT]: 'Nhập từ sản xuất',
  [ProductLedgerMovementType.PARTNER_RETURN]: 'Khách trả hàng',
  [ProductLedgerMovementType.PURCHASE_RECEIPT]: 'Nhập mua hàng',
  [ProductLedgerMovementType.OTHER_RECEIPT]: 'Nhập khác',
  [ProductLedgerMovementType.DELIVERY]: 'Giao hàng (DO)',
  [ProductLedgerMovementType.ADJUSTMENT]: 'Điều chỉnh',
  [ProductLedgerMovementType.OTHER_ISSUE]: 'Xuất khác',
  [ProductLedgerMovementType.REVERSAL]: 'Đảo bút toán (huỷ phiếu)',
};

export function resolveProductLedgerMovementType(
  ledger: Pick<
    ProductLedgerEntry,
    'quantity' | 'inventoryReceipt' | 'inventoryIssue'
  >,
): ProductLedgerMovementType {
  if (ledger.inventoryReceipt) {
    if (ledger.quantity < 0) {
      return ProductLedgerMovementType.REVERSAL;
    }
    switch (ledger.inventoryReceipt.receiptType) {
      case InventoryReceiptType.PRODUCTION:
        return ProductLedgerMovementType.PRODUCTION_RECEIPT;
      case InventoryReceiptType.RETURN:
        return ProductLedgerMovementType.PARTNER_RETURN;
      case InventoryReceiptType.PURCHASE:
        return ProductLedgerMovementType.PURCHASE_RECEIPT;
      case InventoryReceiptType.OTHER:
        return ProductLedgerMovementType.OTHER_RECEIPT;
    }
  }

  if (ledger.inventoryIssue) {
    if (ledger.quantity > 0) {
      return ProductLedgerMovementType.REVERSAL;
    }
    switch (ledger.inventoryIssue.issueType) {
      case InventoryIssueType.SALES:
        return ProductLedgerMovementType.DELIVERY;
      default:
        return ProductLedgerMovementType.OTHER_ISSUE;
    }
  }

  return ledger.quantity >= 0
    ? ProductLedgerMovementType.ADJUSTMENT
    : ProductLedgerMovementType.OTHER_ISSUE;
}
