import type { UseQueryResult } from '@tanstack/react-query';
import { useQueries } from '@tanstack/react-query';
import { NumericFormat } from 'react-number-format';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getProportionalQuotationQuantity } from '@/features/inventory-receipts/constants/quotation-quantity';
import type { InventoryReceiptItemFormValue } from '@/features/inventory-receipts/schemas/inventory-receipt-item-form.schema';
import { updateInventoryReceiptFormDefaultValues } from '@/features/inventory-receipts/schemas/update-inventory-receipt.schema';
import { purchaseOrderQueryOptions } from '@/features/purchase-orders/api';
import { withForm } from '@/hooks/use-app-form';
import { currencySymbols, decimalFormatter } from '@/lib/currency';
import type { InventoryReceiptPurchaseOrderRef } from '@/lib/types/inventory-receipt.type';
import type { Currency } from '@/lib/types/order.type';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';

type PurchaseOrderLine = PurchaseOrderDetail['items'][number];
type PurchaseOrderLineRow = {
  line: PurchaseOrderLine;
  purchaseOrderCode: string;
  currency: Currency;
};

function combinePurchaseOrderLines(
  queryResults: UseQueryResult<PurchaseOrderDetail>[],
) {
  return {
    purchaseOrderLines: queryResults.flatMap(
      (queryResult): PurchaseOrderLineRow[] => {
        const purchaseOrder = queryResult.data;
        if (!purchaseOrder) return [];
        return purchaseOrder.items.map((line) => ({
          line,
          purchaseOrderCode: purchaseOrder.code,
          currency: purchaseOrder.currency,
        }));
      },
    ),
    isFetching: queryResults.some((queryResult) => queryResult.isFetching),
  };
}

export const UpdateInventoryReceiptPurchaseOrderItemsSection = withForm({
  defaultValues: updateInventoryReceiptFormDefaultValues,
  props: {
    disabled: false,
    purchaseOrders: [] as InventoryReceiptPurchaseOrderRef[],
  },
  render: function Render({ form, disabled, purchaseOrders }) {
    const { purchaseOrderLines, isFetching } = useQueries({
      queries: purchaseOrders.map((purchaseOrder) =>
        purchaseOrderQueryOptions(purchaseOrder.id),
      ),
      combine: combinePurchaseOrderLines,
    });

    return (
      <form.Field name="items" mode="array">
        {(itemsField) => {
          const items = itemsField.state.value;

          const findIndex = (purchaseOrderItemId: string) =>
            items.findIndex(
              (row) => row.purchaseOrderItemId === purchaseOrderItemId,
            );

          const toggle = (line: PurchaseOrderLine) => {
            const index = findIndex(line.id);
            if (index >= 0) {
              itemsField.removeValue(index);
              return;
            }

            const { item } = line.purchaseRequestItem;
            const value: InventoryReceiptItemFormValue = {
              itemId: item.id,
              itemLabel: `${item.code} — ${item.name}`,
              itemUnit: item.unit.name,
              purchaseOrderItemId: line.id,
              quantity: line.quantity,
              unitPrice: line.unitPrice ?? undefined,
              quotationQuantity: getProportionalQuotationQuantity(
                line,
                line.quantity,
              ),
              note: line.purchaseRequestItem.note ?? '',
            };
            itemsField.pushValue(value);
          };

          const updateQuantity = (
            line: PurchaseOrderLine,
            quantity: number | undefined,
          ) => {
            const index = findIndex(line.id);
            if (index < 0 || items[index].quantity === quantity) return;
            itemsField.replaceValue(index, {
              ...items[index],
              quantity,
              quotationQuantity: getProportionalQuotationQuantity(
                line,
                quantity,
              ),
            });
          };

          return (
            <div className="px-4 py-5 sm:px-5">
              <div>
                <h2 className="font-heading text-base font-medium text-foreground">
                  Dòng vật tư từ đơn đặt hàng NCC
                </h2>
                <p className="text-sm text-muted-foreground">
                  Chọn dòng cần nhận và điều chỉnh số lượng thực nhận nếu khác
                  số lượng đặt. Chưa hiển thị số lượng đã nhận trước đó/còn lại
                  của từng dòng.
                </p>
              </div>

              <div className="mt-4 overflow-hidden rounded-md border border-dashed border-border/50 bg-card">
                <Table aria-label="Danh sách vật tư đơn đặt hàng NCC">
                  <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
                    <TableRow>
                      <TableHead className="w-10" />
                      <TableHead>PO</TableHead>
                      <TableHead>Vật tư</TableHead>
                      <TableHead className="text-right">SL đặt</TableHead>
                      <TableHead className="text-right">SL thực nhận</TableHead>
                      <TableHead className="text-right">SL báo giá</TableHead>
                      <TableHead className="text-right">Đơn giá</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchaseOrderLines.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7}>
                          <TableEmpty
                            colSpan={7}
                            title={
                              isFetching
                                ? 'Đang tải dòng đơn đặt hàng NCC...'
                                : 'Đơn đặt hàng NCC không có dòng nào'
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ) : (
                      purchaseOrderLines.map(
                        ({ line, purchaseOrderCode, currency }) => {
                          const index = findIndex(line.id);
                          const isSelected = index >= 0;
                          const row = isSelected ? items[index] : null;
                          const { item } = line.purchaseRequestItem;

                          return (
                            <TableRow
                              key={line.id}
                              id={line.id}
                              className="h-14 bg-card hover:bg-muted/25"
                            >
                              <TableCell>
                                <Checkbox
                                  checked={isSelected}
                                  disabled={disabled}
                                  onCheckedChange={() => toggle(line)}
                                  aria-label={`Chọn dòng ${item.code} của ${purchaseOrderCode}`}
                                />
                              </TableCell>
                              <TableCell className="font-mono text-xs font-medium text-primary">
                                {purchaseOrderCode}
                              </TableCell>
                              <TableCell>
                                {item.code} — {item.name}
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {decimalFormatter.format(line.quantity)}{' '}
                                {item.unit.name}
                              </TableCell>
                              <TableCell className="text-right">
                                <NumericFormat
                                  customInput={Input}
                                  className="ml-auto h-8 w-28 text-right text-xs"
                                  value={row?.quantity ?? ''}
                                  disabled={!isSelected || disabled}
                                  thousandSeparator="."
                                  decimalSeparator=","
                                  decimalScale={4}
                                  allowNegative={false}
                                  onValueChange={(values) =>
                                    updateQuantity(line, values.floatValue)
                                  }
                                />
                              </TableCell>
                              <TableCell className="text-right">
                                {line.quotationUnit?.trim() ? (
                                  <div>
                                    <div className="flex items-center justify-end gap-2">
                                      <NumericFormat
                                        customInput={Input}
                                        className="h-8 w-28 text-right text-xs"
                                        aria-label={`SL báo giá ${item.code} của ${purchaseOrderCode}`}
                                        value={row?.quotationQuantity ?? ''}
                                        disabled={!isSelected || disabled}
                                        thousandSeparator="."
                                        decimalSeparator=","
                                        decimalScale={4}
                                        allowNegative={false}
                                        onValueChange={(values) => {
                                          if (!row) return;
                                          itemsField.replaceValue(index, {
                                            ...row,
                                            quotationQuantity:
                                              values.floatValue,
                                          });
                                        }}
                                      />
                                      <span className="text-xs text-muted-foreground">
                                        {line.quotationUnit}
                                      </span>
                                    </div>
                                    {row?.quotationQuantity === 0 && (
                                      <p className="mt-1 text-xs text-destructive">
                                        Phải lớn hơn 0
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-muted-foreground">
                                    —
                                  </span>
                                )}
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {line.unitPrice !== null
                                  ? `${decimalFormatter.format(line.unitPrice)} ${currencySymbols[currency]}`
                                  : '—'}
                              </TableCell>
                            </TableRow>
                          );
                        },
                      )
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          );
        }}
      </form.Field>
    );
  },
});
