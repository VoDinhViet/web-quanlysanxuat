import type { FileResource } from '@/lib/types/file.type';
import type { OrderItemRef, OrderRef } from '@/lib/types/order.type';

export enum ProductionOrderStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  COMPLETED = 'COMPLETED',
}

export const productionOrderStatusLabels: Record<
  ProductionOrderStatus,
  string
> = {
  [ProductionOrderStatus.PENDING]: 'Chờ duyệt',
  [ProductionOrderStatus.APPROVED]: 'Đã duyệt',
  [ProductionOrderStatus.COMPLETED]: 'Hoàn thành',
};

export const ProductionOrderSourceType = {
  ORDER: 'ORDER',
  NCR: 'NCR',
} as const;

export type ProductionOrderSourceType =
  (typeof ProductionOrderSourceType)[keyof typeof ProductionOrderSourceType];

export type ProductionOrder = {
  id: string;
  code: string | null;
  order: OrderRef;
  status: ProductionOrderStatus;
  sourceType: ProductionOrderSourceType;
  ncrCode: string | null;
  productionOrderNote: string | null;
};

export type ProductionOrderDetailItem = {
  orderItemId: string;
  item: OrderItemRef;
  orderQty: number;
  onHandQty: number;
  availableQty: number;
  quantity: number;
  ngPercent: number;
  ngQuantity: number | null;
  fromStockQty: number;
};

export type ProductionOrderDetail = {
  id: string;
  code: string | null;
  status: ProductionOrderStatus;
  approvedAt: string | null;
  order: OrderRef;
  sourceType: ProductionOrderSourceType;
  ncrCode: string | null;
  ncrId: string | null;
  items: ProductionOrderDetailItem[];
  signedFile?: FileResource | null;
  allowedNgPercent: number | null;
  allowedNgQuantity: number | null;
  usesNgThreshold: boolean;
};

export enum ProductionOrderLogAction {
  CREATED = 'CREATED',
  QUANTITY_UPDATED = 'QUANTITY_UPDATED',
  APPROVED = 'APPROVED',
  SIGNED_FILE_UPDATED = 'SIGNED_FILE_UPDATED',
  COMPLETED = 'COMPLETED',
  NG_ALLOWANCE_UPDATED = 'NG_ALLOWANCE_UPDATED',
}

export const productionOrderLogActionLabels: Record<
  ProductionOrderLogAction,
  string
> = {
  [ProductionOrderLogAction.CREATED]: 'Tạo LSX',
  [ProductionOrderLogAction.QUANTITY_UPDATED]: 'Cập nhật SL sản xuất',
  [ProductionOrderLogAction.APPROVED]: 'Duyệt LSX',
  [ProductionOrderLogAction.SIGNED_FILE_UPDATED]: 'Cập nhật file LSX đã ký',
  [ProductionOrderLogAction.COMPLETED]: 'Hoàn thành LSX',
  [ProductionOrderLogAction.NG_ALLOWANCE_UPDATED]: 'Đặt mức NG cho phép',
};

export type ProductionOrderLogPerformerRef = {
  id: string;
  code: string;
  fullName: string;
};

export type ProductionOrderLog = {
  id: string;
  action: ProductionOrderLogAction;
  content: string;
  performerBy: ProductionOrderLogPerformerRef | null;
  createdAt: string;
};
