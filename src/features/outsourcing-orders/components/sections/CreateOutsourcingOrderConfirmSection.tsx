import { useField, useSelector } from '@tanstack/react-form';
import { flexRender, useTable } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { FileText } from 'lucide-react';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';

import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { createOutsourcingOrderConfirmColumns } from '@/features/outsourcing-orders/components/composites/CreateOutsourcingOrderConfirmColumns';
import { sumOutsourcingOrderItemTotals } from '@/features/outsourcing-orders/constants/outsourcing-order-item-totals';
import { createOutsourcingOrderFormDefaultValues } from '@/features/outsourcing-orders/schemas/create-outsourcing-order.schema';
import { useGetSupplierOptions } from '@/features/suppliers/api';
import { withForm } from '@/hooks/use-app-form';
import { decimalFormatter } from '@/lib/currency';
import { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';

type PreviewFieldProps = {
  label: string;
  value: string;
  className?: string;
};

function PreviewField({ label, value, className }: PreviewFieldProps) {
  return (
    <div className={className}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

export const CreateOutsourcingOrderConfirmSection = withForm({
  defaultValues: createOutsourcingOrderFormDefaultValues,
  props: {},
  render: function Render({ form }) {
    const supplier = useGetSupplierOptions();

    const { supplierId, sendDate, expectedReturnDate, note } = useSelector(
      form.store,
      (state) => state.values,
    );
    const items = useField({ form, name: 'items' }).state.value;

    const selectedSupplier = supplier.suppliers.find(
      (s) => s.id === supplierId,
    );
    const operationNames = Array.from(
      new Set(items.map((item) => item.operation.name)),
    ).join(', ');
    const { totalQuantity, totalWeight, totalArea } =
      sumOutsourcingOrderItemTotals(items);
    const today = format(new Date(), 'dd/MM/yyyy HH:mm', { in: vnZone });

    const table = useTable({
      data: items,
      columns: createOutsourcingOrderConfirmColumns,
      features: appTableFeatures,
    });

    return (
      <div className="px-4 py-5 sm:px-5">
        <div>
          <h2 className="font-heading text-base font-medium text-foreground">
            ③ Xác nhận & tạo phiếu
          </h2>
          <p className="text-sm text-muted-foreground">
            Kiểm tra lại toàn bộ phiếu trước khi tạo.
          </p>
        </div>

        <div className="mt-4 overflow-hidden rounded-md border border-border/50 bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border/50 bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Phiếu xuất đi gia công ngoài (OS-OUT)
                </p>
                <p className="text-xs text-muted-foreground">
                  Mã phiếu cấp tự động khi tạo · Lập {today}
                </p>
              </div>
            </div>
            <Badge variant="outline" className="border-dashed">
              Nháp
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <PreviewField
              label="Nhà cung cấp gia công"
              value={
                selectedSupplier
                  ? `${selectedSupplier.name} (${selectedSupplier.code})`
                  : '—'
              }
            />
            <PreviewField
              label="Ngày gửi đi"
              value={
                sendDate
                  ? format(parseISO(sendDate, { in: vnZone }), 'dd/MM/yyyy')
                  : '—'
              }
            />
            <PreviewField
              label="Ngày cần nhận về"
              value={
                expectedReturnDate
                  ? format(
                      parseISO(expectedReturnDate, { in: vnZone }),
                      'dd/MM/yyyy',
                    )
                  : '—'
              }
            />
            <PreviewField
              label="Công đoạn gia công"
              value={operationNames || '—'}
              className="sm:col-span-2 lg:col-span-4"
            />
            <PreviewField
              label="Ghi chú phiếu"
              value={note || '—'}
              className="sm:col-span-2 lg:col-span-4"
            />
          </div>

          <div className="grid grid-cols-2 divide-x divide-border/50 border-y border-border/50 bg-muted/20 sm:grid-cols-4">
            {[
              { label: 'Số dòng', value: String(items.length) },
              {
                label: 'Tổng SL gửi',
                value: decimalFormatter.format(totalQuantity),
              },
              {
                label: 'Tổng trọng lượng',
                value: `${decimalFormatter.format(totalWeight)} kg`,
              },
              {
                label: 'Tổng diện tích',
                value: `${decimalFormatter.format(totalArea)} m²`,
              },
            ].map((stat) => (
              <div key={stat.label} className="px-4 py-3 text-center">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="mt-0.5 text-sm font-medium text-foreground tabular-nums">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto">
            <Table
              aria-label="Danh sách chi tiết gửi gia công"
              className="min-w-[860px] table-fixed"
            >
              <TableHeader className="[&>tr]:h-12">
                <TableRow>
                  {table.getFlatHeaders().map((header) => (
                    <TableHead
                      key={header.id}
                      className={header.column.columnDef.meta?.headerClassName}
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
                {table.getRowModel().rows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={createOutsourcingOrderConfirmColumns.length}
                    >
                      <TableEmpty colSpan={10} title="Chưa có dòng nào" />
                    </TableCell>
                  </TableRow>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.original.productionJobOperationId}
                      className="h-14"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cell.column.columnDef.meta?.cellClassName}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )}
              </TableBody>
              <TableFooter>
                <TableRow className="h-12">
                  <TableCell colSpan={6} className="font-medium">
                    Tổng
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {decimalFormatter.format(totalQuantity)}
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {decimalFormatter.format(totalWeight)}
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {decimalFormatter.format(totalArea)}
                  </TableCell>
                  <TableCell />
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        </div>

        <div className="mt-4 rounded-md bg-muted/30 p-4">
          <p className="text-xs text-muted-foreground">
            Phiếu sẽ ở trạng thái{' '}
            <strong className="font-medium text-foreground">Nháp</strong> sau
            khi lưu, hàng chưa coi là rời xưởng. Bấm "Gửi duyệt" trên phiếu để
            người có quyền duyệt xem xét; sau khi được duyệt, bấm "Xác nhận xuất
            gia công". Khi còn Nháp hoặc bị từ chối, phiếu vẫn sửa được.
          </p>
        </div>

        <form.Subscribe
          selector={(state) => ({
            canSubmit: state.canSubmit,
            isSubmitting: state.isSubmitting,
          })}
        >
          {({ canSubmit, isSubmitting }) =>
            !canSubmit &&
            !isSubmitting && (
              <div className="mt-4 rounded-md bg-destructive/10 p-4 text-xs text-destructive">
                Còn thông tin chưa hợp lệ — quay lại bước ② để sửa (SL gửi vượt
                mức cho phép, hoặc ngày nhận trước ngày gửi).
              </div>
            )
          }
        </form.Subscribe>
      </div>
    );
  },
});
