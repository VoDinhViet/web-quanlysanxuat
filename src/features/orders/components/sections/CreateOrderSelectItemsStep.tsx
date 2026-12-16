import { Gallery, Magnifer } from '@solar-icons/react';
import { useField } from '@tanstack/react-form';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { flexRender, useTable } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';
import type { PageSize } from '@/components/shared/composites/Pagination';
import { Pagination } from '@/components/shared/composites/Pagination';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { inventoryProductsQueryOptions } from '@/features/inventory-products/api';
import type { SelectableProduct } from '@/features/orders/components/composites/OrderItemsSelectColumns';
import { buildOrderItemsSelectColumns } from '@/features/orders/components/composites/OrderItemsSelectColumns';
import { createOrderFormDefaultValues } from '@/features/orders/schemas/create-order.schema';
import { withForm } from '@/hooks/use-app-form';
import { appTableFeatures } from '@/lib/table-features';
import type { ProductInventoryItem } from '@/lib/types/inventory-product.type';
import { OrderItemStatus } from '@/lib/types/order.type';

// Bước ② của wizard: danh mục sản phẩm có ảnh/tồn kho, tìm kiếm + phân trang, tick chọn nhiều —
// tick là ghi thẳng vào `items` field-array của form (pushValue/removeValue qua useField), không
// còn state "đang chọn tạm" riêng như bản popup cũ (OrderItemsPickerDialog.tsx, xem lịch sử). Bỏ
// tick 1 dòng đang có trong đơn tương đương xoá dòng đó khỏi đơn.
export const CreateOrderSelectItemsStep = withForm({
  defaultValues: createOrderFormDefaultValues,
  props: {},
  render: function Render({ form }) {
    // `useField`, không phải `form.Field`'s render-prop — useTable/useMemo dưới là hook thật,
    // chỉ gọi được ở top level component, không phải trong callback render-prop lồng nhau. Cùng
    // idiom PurchaseRequestCreateSupplyPickerSection.tsx.
    const itemsField = useField({ form, name: 'items' });
    const items = itemsField.state.value;
    const selectedItemIds = useMemo(
      () => new Set(items.map((item) => item.itemId)),
      [items],
    );

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<PageSize>(10);
    const [q, setQ] = useState('');
    const [debouncedQ] = useDebounceValue(q, 300);

    const query = useQuery({
      ...inventoryProductsQueryOptions({
        page,
        limit: pageSize,
        q: debouncedQ.trim() || undefined,
      }),
      placeholderData: keepPreviousData,
    });

    const products = useMemo(() => query.data?.data ?? [], [query.data]);
    const pagination = query.data?.pagination;

    const allChecked =
      products.length > 0 &&
      products.every((product) => selectedItemIds.has(product.id));

    const selectableProducts: SelectableProduct[] = useMemo(
      () =>
        products.map((product) => ({
          ...product,
          isSelected: selectedItemIds.has(product.id),
        })),
      [products, selectedItemIds],
    );

    const toggleItem = useCallback(
      (item: ProductInventoryItem) => {
        const index = items.findIndex((field) => field.itemId === item.id);
        if (index >= 0) {
          itemsField.removeValue(index);
          return;
        }
        itemsField.pushValue({
          itemId: item.id,
          itemLabel: item.name,
          itemUnit: item.unit.name,
          itemRevision: item.revision,
          itemImageUrl: item.image?.url ?? '',
          quantity: 1,
          unitPrice: 0,
          discountPercent: 0,
          note: '',
          status: OrderItemStatus.NORMAL,
        });
      },
      [items, itemsField],
    );

    const toggleAllOnPage = useCallback(
      (checked: boolean) => {
        if (checked) {
          const newItems = products
            .filter((product) => !selectedItemIds.has(product.id))
            .map((item) => ({
              itemId: item.id,
              itemLabel: item.name,
              itemUnit: item.unit.name,
              itemRevision: item.revision,
              itemImageUrl: item.image?.url ?? '',
              quantity: 1,
              unitPrice: 0,
              discountPercent: 0,
              note: '',
              status: OrderItemStatus.NORMAL,
            }));
          if (newItems.length > 0) {
            itemsField.setValue([...items, ...newItems]);
          }
          return;
        }

        const idsOnPage = new Set(products.map((product) => product.id));
        itemsField.setValue(
          items.filter((item) => !idsOnPage.has(item.itemId)),
        );
      },
      [products, selectedItemIds, items, itemsField],
    );

    const columns = useMemo(
      () =>
        buildOrderItemsSelectColumns({
          allChecked,
          onToggleRow: toggleItem,
          onToggleAll: toggleAllOnPage,
        }),
      [allChecked, toggleItem, toggleAllOnPage],
    );

    const table = useTable({
      data: selectableProducts,
      columns,
      features: appTableFeatures,
    });

    return (
      <div className="px-4 py-5 sm:px-5">
        <div>
          <h2 className="font-heading text-base font-medium text-foreground">
            Chọn sản phẩm
          </h2>
          <p className="text-sm text-muted-foreground">
            {`Đã chọn ${selectedItemIds.size} sản phẩm — tick chọn để thêm/bỏ khỏi đơn hàng`}
          </p>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <div className="relative flex-1">
            <Input
              className="pr-9 text-xs placeholder:text-muted-foreground/75"
              placeholder="Tìm mã hoặc tên sản phẩm..."
              value={q}
              onChange={(event) => {
                setQ(event.target.value);
                setPage(1);
              }}
            />
            <Magnifer className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
          <RoutePermissionGate route="/manage/products/create">
            <Link
              to="/manage/products/create"
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ className: 'gap-1.5 text-xs' })}
            >
              <Plus className="size-4" />
              Tạo sản phẩm
            </Link>
          </RoutePermissionGate>
        </div>

        <div className="mt-4 max-h-[420px] overflow-x-auto overflow-y-auto rounded-md border border-dashed border-border/50 bg-card">
          <Table aria-label="Danh mục sản phẩm">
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
                  <TableCell colSpan={columns.length}>
                    <TableEmpty
                      icon={Gallery}
                      colSpan={columns.length}
                      title={
                        query.isPending
                          ? 'Đang tải...'
                          : 'Không tìm thấy sản phẩm'
                      }
                      description={
                        query.isPending ? undefined : 'Thử một từ khoá khác.'
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.original.id}
                    className="h-14 cursor-pointer bg-card transition-colors hover:bg-muted/25"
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
          </Table>
        </div>

        {pagination && (
          <Pagination
            page={pagination.currentPage}
            pageSize={pagination.limit}
            total={pagination.totalRecords}
            onPageChange={setPage}
            onPageSizeChange={(nextPageSize) => {
              setPageSize(nextPageSize);
              setPage(1);
            }}
          />
        )}
      </div>
    );
  },
});
