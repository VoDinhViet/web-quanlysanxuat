import { ItemImageCell } from '@/components/shared/primitives/ItemImageCell';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { createInventoryReceiptPurchaseFormDefaultValues } from '@/features/inventory-receipts/schemas/create-inventory-receipt-purchase.schema';
import { withForm } from '@/hooks/use-app-form';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';
import { cn } from '@/lib/utils';

const quantityFormatter = new Intl.NumberFormat('vi-VN');
// Bước ② — xem trước đọc-only các dòng của các PO đã chọn ở bước ① (việc seed `items` cho bước ③
// được thực hiện ở cấp form cha trong CreateInventoryReceiptPurchaseForm.tsx, nơi cũng fetch các PO).
export const CreateInventoryReceiptPurchasePreviewSection = withForm({
  defaultValues: createInventoryReceiptPurchaseFormDefaultValues,
  props: {
    disabled: false,
    purchaseOrders: [] as PurchaseOrderDetail[],
    isPoFetching: false,
  },
  render: function Render({ purchaseOrders, isPoFetching }) {
    const lines = purchaseOrders.flatMap((purchaseOrder) =>
      purchaseOrder.items.map((line) => ({
        line,
        purchaseOrderCode: purchaseOrder.code,
      })),
    );
    const supplierName = purchaseOrders.at(0)?.supplier.name;

    return (
      <div className="px-4 py-5 sm:px-5">
        <div>
          <h2 className="font-heading text-base font-medium text-foreground">
            ② Xem trước nội dung đơn đặt hàng NCC
          </h2>
          {supplierName ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-mono font-medium text-primary">
                {purchaseOrders
                  .map((purchaseOrder) => purchaseOrder.code)
                  .join(', ')}
              </span>{' '}
              — {supplierName}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Xem trước chi tiết vật tư của các PO đã chọn.
            </p>
          )}
        </div>

        <div className="mt-4 overflow-hidden rounded-md border border-dashed border-border/50 bg-card">
          <Table aria-label="Danh sách vật tư đơn đặt hàng NCC">
            <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
              <TableRow>
                <TableHead id="index" className="w-14 text-center">
                  STT
                </TableHead>
                <TableHead id="purchaseOrder" className="min-w-28">
                  PO
                </TableHead>
                <TableHead id="image" className="w-16 text-center">
                  Ảnh
                </TableHead>
                <TableHead id="code" className="min-w-32">
                  Mã vật tư
                </TableHead>
                <TableHead id="name" className="min-w-44">
                  Tên vật tư
                </TableHead>
                <TableHead id="unit" className="w-20">
                  ĐVT
                </TableHead>
                <TableHead id="onHand" className="w-28 text-right">
                  Tồn thực tế
                </TableHead>
                <TableHead id="quantity" className="w-28 text-right">
                  SL đặt
                </TableHead>
                <TableHead id="received" className="w-28 text-right">
                  SL đã nhận
                </TableHead>
                <TableHead id="remaining" className="w-28 text-right">
                  Còn lại
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lines.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10}>
                    <TableEmpty
                      colSpan={10}
                      title={
                        isPoFetching
                          ? 'Đang tải dòng đơn đặt hàng NCC...'
                          : 'Đơn đặt hàng NCC không có dòng nào'
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                lines.map(({ line, purchaseOrderCode }, index) => {
                  const received = line.receivedQuantity;
                  const remaining = Math.max(line.quantity - received, 0);
                  return (
                    <TableRow
                      key={line.id}
                      id={line.id}
                      className="h-12 bg-card"
                    >
                      <TableCell className="text-center text-muted-foreground">
                        {index + 1}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-medium text-primary">
                        {purchaseOrderCode}
                      </TableCell>
                      <TableCell>
                        <ItemImageCell
                          image={line.purchaseRequestItem.item.image}
                          name={line.purchaseRequestItem.item.name}
                        />
                      </TableCell>
                      <TableCell className="font-mono font-medium text-foreground">
                        {line.purchaseRequestItem.item.code}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {line.purchaseRequestItem.item.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {line.purchaseRequestItem.item.unit.name}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground tabular-nums">
                        {quantityFormatter.format(line.onHand)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {quantityFormatter.format(line.quantity)}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground tabular-nums">
                        {quantityFormatter.format(received)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          'text-right font-medium tabular-nums',
                          remaining === 0
                            ? 'font-normal text-muted-foreground'
                            : 'text-foreground',
                        )}
                      >
                        {remaining === 0
                          ? 'Đã nhận đủ'
                          : quantityFormatter.format(remaining)}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  },
});
