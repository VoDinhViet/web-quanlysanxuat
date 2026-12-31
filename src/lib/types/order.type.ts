import { differenceInCalendarDays, parseISO } from 'date-fns';

import { vnZone } from '@/lib/time';
import type { PartnerPerson } from '@/lib/types/business-partner.type';
import type { FileResource } from '@/lib/types/file.type';
import type { ItemFile, ItemRef } from '@/lib/types/item.type';
import type { PaymentTerm } from '@/lib/types/payment-term.type';
import type { UnitRef } from '@/lib/types/unit.type';

export const OrderStatus = {
  DRAFT: 'DRAFT',
  PENDING_CONFIRMATION: 'PENDING_CONFIRMATION',
  REJECTED: 'REJECTED',
  AWAITING_PRODUCTION: 'AWAITING_PRODUCTION',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const orderStatusLabels: Record<OrderStatus, string> = {
  [OrderStatus.DRAFT]: 'Nháp',
  [OrderStatus.PENDING_CONFIRMATION]: 'Chờ xác nhận',
  [OrderStatus.REJECTED]: 'Từ chối',
  [OrderStatus.AWAITING_PRODUCTION]: 'Chờ sản xuất',
  [OrderStatus.IN_PROGRESS]: 'Đang thực hiện',
  [OrderStatus.COMPLETED]: 'Hoàn thành',
  [OrderStatus.CANCELLED]: 'Đã hủy',
};

export const orderStatusDescriptions: Record<OrderStatus, string> = {
  [OrderStatus.DRAFT]: 'Đơn nháp, sửa tự do, chưa gửi duyệt',
  [OrderStatus.PENDING_CONFIRMATION]: 'Đã gửi, chờ Giám đốc duyệt',
  [OrderStatus.REJECTED]: 'Giám đốc từ chối — sửa lại sẽ tự về Nháp',
  [OrderStatus.AWAITING_PRODUCTION]: 'Đã duyệt, chờ đưa vào sản xuất',
  [OrderStatus.IN_PROGRESS]: 'Đơn hàng đang được xử lý',
  [OrderStatus.COMPLETED]: 'Đã hoàn thành, kết thúc đơn hàng',
  [OrderStatus.CANCELLED]: 'Đơn hàng đã bị hủy',
};

const notUpdatableStatuses: ReadonlySet<OrderStatus> = new Set([
  OrderStatus.PENDING_CONFIRMATION,
  OrderStatus.AWAITING_PRODUCTION,
  OrderStatus.IN_PROGRESS,
  OrderStatus.COMPLETED,
  OrderStatus.CANCELLED,
]);

export function canUpdateOrder(status: OrderStatus): boolean {
  return !notUpdatableStatuses.has(status);
}

export function canUpdateOrderBuyerPo(status: OrderStatus): boolean {
  return (
    status === OrderStatus.AWAITING_PRODUCTION ||
    status === OrderStatus.IN_PROGRESS
  );
}

export function resolveOrderUpdateDisabledHint(status: OrderStatus): string {
  if (status === OrderStatus.PENDING_CONFIRMATION) {
    return 'Đơn hàng đã gửi duyệt, đang chờ xác nhận nên không thể chỉnh sửa';
  }
  if (
    status === OrderStatus.AWAITING_PRODUCTION ||
    status === OrderStatus.IN_PROGRESS
  ) {
    return 'Đơn hàng đã được duyệt nên không thể chỉnh sửa';
  }
  return 'Đơn hàng đã hoàn thành hoặc đã hủy nên không thể chỉnh sửa';
}

export const awaitingDeliveryTone = 'AWAITING_DELIVERY';
export const awaitingDeliveryLabel = 'Chờ giao hàng';
export const awaitingDeliveryDescription =
  'Đã xong sản xuất, hoàn thành khi giao đủ hàng';

export const overdueTone = 'OVERDUE';
export const overdueLabel = 'Trễ hạn';
export const overdueDescription = 'Đơn hàng đã quá ngày giao';

export const Currency = {
  VND: 'VND',
  USD: 'USD',
} as const;

export type Currency = (typeof Currency)[keyof typeof Currency];

export const OrderDiscountType = {
  PERCENT: 'PERCENT',
  AMOUNT: 'AMOUNT',
} as const;

export type OrderDiscountType =
  (typeof OrderDiscountType)[keyof typeof OrderDiscountType];

export const orderDiscountTypeLabels: Record<OrderDiscountType, string> = {
  [OrderDiscountType.PERCENT]: '%',
  [OrderDiscountType.AMOUNT]: 'Số tiền',
};

export const OrderItemStatus = {
  NORMAL: 'NORMAL',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderItemStatus =
  (typeof OrderItemStatus)[keyof typeof OrderItemStatus];

export const orderItemStatusLabels: Record<OrderItemStatus, string> = {
  [OrderItemStatus.NORMAL]: 'Bình thường',
  [OrderItemStatus.CANCELLED]: 'Đã hủy',
};

export type OrderBusinessPartnerRef = {
  id: string;
  code: string;
  name: string;
  taxCode: string | null;
  phoneNumber: string | null;
  email: string | null;
  address: string | null;
};

export type OrderUserRef = {
  id: string;
  code: string;
  fullName: string;
};

export type OrderRef = {
  id: string;
  code: string;
  buyerPoNo: string | null;
  partner: OrderBusinessPartnerRef | null;
  orderDate: string;
  dueDate: string | null;
  note: string | null;
};

export type Order = {
  id: string;
  code: string;
  buyerPoNo: string | null;
  partner: OrderBusinessPartnerRef | null;
  orderDate: string;
  dueDate: string | null;
  totalVnd: number;
  status: OrderStatus;
  isProductionCompleted: boolean;
  expired: boolean;
  paymentTerm: PaymentTerm | null;
  assignedUser: OrderUserRef | null;
  creatorBy: OrderUserRef | null;
  createdAt: string;
  updatedAt: string;
};

export type OrderItemRef = {
  id: string;
  code: string;
  revision?: string;
  name: string;
  unit: UnitRef;
  image: FileResource | null;
  files?: ItemFile[];
};

export type OrderItem = {
  id: string;
  quantity: number;
  issuedQty: number;
  productionQuantity: number | null;
  remainingQty: number;
  unitPrice: number;
  discountPercent: number;
  lineTotal: number;
  note: string | null;
  status: OrderItemStatus;
  sortOrder: number;
  item: ItemRef;
  unit: UnitRef;
  image: FileResource | null;
};

export type OrderFile = {
  id: string;
  file: FileResource;
};

export type OrderDetail = Order & {
  consigneeAddress: string | null;
  partnerPerson: PartnerPerson | null;
  currency: Currency;
  exchangeRate: number;
  subtotal: number;
  discountType: OrderDiscountType;
  discountValue: number;
  discountAmount: number;
  vatPercent: number;
  vatAmount: number;
  shippingFee: number;
  total: number;
  note: string | null;
  internalNote: string | null;
  files: OrderFile[];
  approverBy: OrderUserRef | null;
  approvedAt: string | null;
  rejecterBy: OrderUserRef | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  completedAt: string | null;
  completionReason: string | null;
};

export function isAwaitingDelivery(
  order: Pick<Order, 'status' | 'isProductionCompleted'>,
): boolean {
  return (
    order.status === OrderStatus.IN_PROGRESS && order.isProductionCompleted
  );
}

export type OrderStats = {
  totalOrders: number;
  totalOrdersTrendPercent: number | null;
  totalValue: number;
  totalValueTrendPercent: number | null;
  completedValue: number;
  completedValuePercentOfTotal: number;
  inProgress: number;
  inProgressPercentOfTotal: number;
  expired: number;
  expiredTrendCount: number;
  completed: number;
  completedPercentOfTotal: number;
};

export type DeliveryTone = 'overdue' | 'near-due' | 'normal';

const nearDueDays = 3;

export function resolveDeliveryTone(order: Order): DeliveryTone {
  if (order.expired) {
    return 'overdue';
  }

  if (order.status === OrderStatus.COMPLETED || order.dueDate === null) {
    return 'normal';
  }

  const daysLeft = differenceInCalendarDays(
    parseISO(order.dueDate, { in: vnZone }),
    new Date(),
  );

  return daysLeft <= nearDueDays ? 'near-due' : 'normal';
}
