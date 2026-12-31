import { Box } from '@solar-icons/react';
import { flexRender, useTable } from '@tanstack/react-table';
import { PackageSearch, TriangleAlert } from 'lucide-react';
import { useMemo } from 'react';
import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FieldError } from '@/components/ui/field';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ProductionOrderAcceptedNgCell,
  ProductionOrderAcceptedNgText,
} from '@/features/production-orders/components/composites/ProductionOrderAcceptedNgCell';
import { buildProductionOrderItemsColumns } from '@/features/production-orders/components/composites/ProductionOrderItemsColumns';
import { getChangedProductionItems } from '@/features/production-orders/constants/production-order-decision';
import { updateProductionOrderFormDefaultValues } from '@/features/production-orders/schemas/update-production-order.schema';
import { withForm } from '@/hooks/use-app-form';
import { decimalFormatter } from '@/lib/currency';
import { appTableFeatures } from '@/lib/table-features';
import type { ProductionOrderDetail } from '@/lib/types/production-order.type';
import {
  ProductionOrderSourceType,
  ProductionOrderStatus,
} from '@/lib/types/production-order.type';
import { cn } from '@/lib/utils';

type ProductionOrderQuantityStaticProps = {
  quantity: number;
};

function ProductionOrderQuantityStatic({
  quantity,
}: ProductionOrderQuantityStaticProps) {
  return (
    <span
      className={cn(
        'font-medium tabular-nums',
        quantity > 0 ? 'text-destructive' : 'text-success',
      )}
    >
      {decimalFormatter.format(quantity)}
    </span>
  );
}

export const ProductionOrderItemsCard = withForm({
  defaultValues: updateProductionOrderFormDefaultValues,
  props: {
    production: {} as ProductionOrderDetail,
    isSaving: false,
  },
  render: function Render({ form, production, isSaving }) {
    const isPending = production.status === ProductionOrderStatus.PENDING;
    const { items } = production;

    const totalOrderQty = items.reduce((sum, item) => sum + item.orderQty, 0);
    const totalOnHandQty = items.reduce((sum, item) => sum + item.onHandQty, 0);
    const totalAvailableQty = items.reduce(
      (sum, item) => sum + item.availableQty,
      0,
    );
    const totalFromStockQty = items.reduce(
      (sum, item) => sum + item.fromStockQty,
      0,
    );

    const columns = useMemo(
      () =>
        buildProductionOrderItemsColumns({
          renderQuantityCell: (item, index) =>
            isPending ? (
              <PermissionGate
                permission="production:update"
                fallback={
                  <ProductionOrderQuantityStatic quantity={item.quantity} />
                }
              >
                <form.Field name={`items[${index}].quantity`}>
                  {(field) => (
                    <div className="ml-auto flex w-28 flex-col items-end gap-1">
                      <NumericCellInput
                        min={0}
                        value={field.state.value}
                        onValueChange={field.handleChange}
                        disabled={isSaving}
                      />
                      <FieldError
                        errors={field.state.meta.errors}
                        className="text-right text-xs"
                      />
                    </div>
                  )}
                </form.Field>
              </PermissionGate>
            ) : (
              <ProductionOrderQuantityStatic quantity={item.quantity} />
            ),
          renderNgCell: (item, index) =>
            isPending ? (
              <PermissionGate
                permission="production:update"
                fallback={<ProductionOrderAcceptedNgText item={item} />}
              >
                <ProductionOrderAcceptedNgCell
                  form={form}
                  index={index}
                  unitName={item.item.unit.name}
                  isSaving={isSaving}
                />
              </PermissionGate>
            ) : (
              <ProductionOrderAcceptedNgText item={item} />
            ),
        }),
      [form, isPending, isSaving],
    );

    const table = useTable({
      data: items,
      columns,
      features: appTableFeatures,
    });

    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (form.state.isSubmitting) return;
          form.handleSubmit();
        }}
        noValidate
      >
        <div className="flex items-center gap-3 border-b border-border/60 px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 font-heading text-base font-medium text-foreground">
              <Box className="size-4 text-muted-foreground" />
              Quyết định sản xuất
            </h2>
            <p className="text-sm text-muted-foreground">
              Số lượng sản xuất theo từng dòng sản phẩm của đơn hàng
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {items.length === 0 ? (
            production.sourceType === ProductionOrderSourceType.NCR ? (
              <TableEmpty
                icon={PackageSearch}
                title={`LSX phụ từ NCR ${production.ncrCode ?? ''} không có dòng đơn hàng`}
                description="LSX này sản xuất theo Job đã tạo khi duyệt NCR. Theo dõi tiến độ, báo cáo và yêu cầu OQC tại Quản lý sản xuất với cùng mã LSX."
              />
            ) : (
              <TableEmpty
                icon={PackageSearch}
                title="Đơn hàng không có dòng sản phẩm nào cần lập kế hoạch sản xuất"
                description="Danh sách dòng sản phẩm cần lập kế hoạch sản xuất sẽ hiện ở đây khi có dữ liệu."
              />
            )
          ) : (
            <div className="space-y-3">
              <div className="overflow-x-auto rounded-md border border-border/50">
                <Table
                  aria-label="Danh sách dòng sản phẩm"
                  className="[&_td]:px-2 [&_th]:px-2"
                >
                  <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
                    <TableRow>
                      {table.getFlatHeaders().map((header) => (
                        <TableHead
                          key={header.id}
                          className={
                            header.column.columnDef.meta?.headerClassName
                          }
                        >
                          {!header.isPlaceholder &&
                            flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.original.orderItemId}
                        className="h-14 bg-card hover:bg-muted/25"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className={
                              cell.column.columnDef.meta?.cellClassName
                            }
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow className="h-14">
                      <TableCell colSpan={4}>Tổng cộng</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {decimalFormatter.format(totalOrderQty)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {decimalFormatter.format(totalOnHandQty)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {decimalFormatter.format(totalAvailableQty)}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        <form.Subscribe
                          selector={(state) => state.values.items}
                        >
                          {(formItems) =>
                            decimalFormatter.format(
                              formItems.reduce(
                                (sum, formItem) =>
                                  sum + (formItem.quantity ?? 0),
                                0,
                              ),
                            )
                          }
                        </form.Subscribe>
                      </TableCell>
                      <TableCell />
                      <TableCell className="text-right font-medium tabular-nums">
                        {decimalFormatter.format(totalFromStockQty)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>

              <p className="text-xs text-muted-foreground">
                Công thức: Khả dụng = Tồn kho TP hiện có − số đã giữ chỗ bởi LSX
                khác. Hai số tồn là số hiện tại khi LSX chờ duyệt, và được chốt
                lúc duyệt LSX. Số lượng sản xuất được điền sẵn bằng SL theo đơn
                hàng − Khả dụng (nếu Khả dụng ≥ 0, ngược lại bằng SL theo đơn
                hàng) tại thời điểm đơn hàng được duyệt, không tự đổi theo tồn
                mới, và có thể chỉnh lại khi LSX còn chờ duyệt. Lấy từ tồn = SL
                theo đơn hàng − Số lượng sản xuất (không âm), được tính lại sau
                mỗi lần lưu. NG chấp nhận (theo % hoặc theo số lượng) là phần
                được phép hụt: công đoạn đạt đủ SL kế hoạch trừ NG chấp nhận thì
                tự hoàn thành; khoá sau khi duyệt LSX.
              </p>

              <form.Subscribe
                selector={(state) =>
                  getChangedProductionItems(state.values, production).length > 0
                }
              >
                {(hasUnsavedChanges) =>
                  hasUnsavedChanges ? (
                    <Alert className="border-warning/30 bg-warning/10 py-2.5">
                      <TriangleAlert className="text-warning" />
                      <AlertDescription className="text-xs text-warning/90">
                        Có thay đổi chưa lưu. Nhấn "Lưu thay đổi" để cập nhật số
                        lượng sản xuất trước khi duyệt LSX.
                      </AlertDescription>
                    </Alert>
                  ) : null
                }
              </form.Subscribe>
            </div>
          )}
        </div>
      </form>
    );
  },
});
