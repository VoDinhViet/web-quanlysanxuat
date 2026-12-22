import { useQueries } from '@tanstack/react-query';

import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { purchaseOrderQueryOptions } from '@/features/purchase-orders/api';
import type { InventoryReceiptDetail } from '@/lib/types/inventory-receipt.type';
import { roundDecimal } from '@/lib/utils';

type ClosePurchaseOrdersFieldProps = {
  inventoryReceipt: InventoryReceiptDetail;
  closingOrderIds: string[];
  onClosingOrderIdsChange: (next: string[]) => void;
  reason: string;
  onReasonChange: (next: string) => void;
};

// Offers to close the orders that will still be short once this receipt is posted.
export function ClosePurchaseOrdersField({
  inventoryReceipt,
  closingOrderIds,
  onClosingOrderIdsChange,
  reason,
  onReasonChange,
}: ClosePurchaseOrdersFieldProps) {
  const orderIds = [
    ...new Set(
      inventoryReceipt.items.flatMap((item) =>
        item.purchaseOrder ? [item.purchaseOrder.id] : [],
      ),
    ),
  ];
  const orderQueries = useQueries({
    queries: orderIds.map((orderId) => purchaseOrderQueryOptions(orderId)),
  });

  const receivingByOrderItemId = new Map<string, number>();
  for (const item of inventoryReceipt.items) {
    if (!item.purchaseOrderItem) continue;
    const { id } = item.purchaseOrderItem;
    receivingByOrderItemId.set(
      id,
      (receivingByOrderItemId.get(id) ?? 0) +
        item.quantity -
        (item.returnedQuantity ?? 0),
    );
  }

  const shortOrders = orderQueries.flatMap(({ data: order }) => {
    if (!order || order.closedAt) return [];
    const isShort = order.items.some(
      (line) =>
        roundDecimal(
          line.quantity -
            line.receivedQuantity -
            (receivingByOrderItemId.get(line.id) ?? 0),
        ) > 0,
    );
    if (!isShort) return [];
    return [order];
  });

  if (shortOrders.length === 0) return null;

  return (
    <div className="space-y-2">
      {shortOrders.map((order) => (
        <div key={order.id} className="flex items-center gap-2 text-sm">
          <Checkbox
            id={`close-order-${order.id}`}
            checked={closingOrderIds.includes(order.id)}
            onCheckedChange={(checked) => {
              const others = closingOrderIds.filter((id) => id !== order.id);
              if (checked) others.push(order.id);
              onClosingOrderIdsChange(others);
            }}
          />
          <label htmlFor={`close-order-${order.id}`}>
            Đóng {order.code} sau phiếu này (đơn còn thiếu, không nhận thêm)
          </label>
        </div>
      ))}
      {closingOrderIds.length > 0 && (
        <Textarea
          aria-label="Lý do đóng đơn đặt hàng"
          placeholder="Lý do đóng đơn (bắt buộc)"
          maxLength={1000}
          value={reason}
          onChange={(event) => onReasonChange(event.target.value)}
        />
      )}
    </div>
  );
}
