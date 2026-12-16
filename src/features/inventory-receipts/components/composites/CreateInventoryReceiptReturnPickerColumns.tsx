import { createColumnHelper } from '@tanstack/react-table';
import { ItemImageCell } from '@/components/shared/primitives/ItemImageCell';

import { Checkbox } from '@/components/ui/checkbox';
import type { appTableFeatures } from '@/lib/table-features';
import type { FileResource } from '@/lib/types/file.type';
import type { Supply } from '@/lib/types/supply.type';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

// Dòng của bảng chọn: vật tư (`Supply`) hoặc thành phẩm (`ProductInventoryItem`) đều đủ các field này.
export type InventoryReceiptPickerItem = Pick<
  Supply,
  'id' | 'code' | 'name' | 'unit' | 'onHand'
> & { image: Pick<FileResource, 'url' | 'thumbnailUrl'> | null };

const inventoryReceiptReturnPickerColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  InventoryReceiptPickerItem
>();

export type BuildCreateInventoryReceiptReturnPickerColumnsArgs = {
  pickedIds: Set<string>;
  disabled: boolean;
  allChecked: boolean;
  itemHeader?: string;
  onToggleRow: (row: InventoryReceiptPickerItem) => void;
  onToggleAll: (checked: boolean) => void;
};

// Own useReactTable columns, cùng khuôn PurchaseRequestCreateSupplyPickerColumns.tsx — không có
// cột "Định mức tồn"/"Khách hàng" như bản đó vì bảng này đã lọc sẵn theo đúng 1 khách hàng
// (customerId chọn ở bước ①), lặp lại cột đó là thừa.
export function buildCreateInventoryReceiptReturnPickerColumns({
  pickedIds,
  disabled,
  allChecked,
  itemHeader = 'Vật tư',
  onToggleRow,
  onToggleAll,
}: BuildCreateInventoryReceiptReturnPickerColumnsArgs) {
  return inventoryReceiptReturnPickerColumnHelper.columns([
    inventoryReceiptReturnPickerColumnHelper.display({
      id: 'select',
      header: () => (
        <Checkbox
          checked={allChecked}
          disabled={disabled}
          onCheckedChange={onToggleAll}
          aria-label="Chọn tất cả trang này"
        />
      ),
      meta: {
        headerClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
        cellClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
      },
      cell: ({ row }) => (
        <Checkbox
          checked={pickedIds.has(row.original.id)}
          disabled={disabled}
          onCheckedChange={() => onToggleRow(row.original)}
          aria-label={`Chọn ${row.original.name}`}
        />
      ),
    }),
    inventoryReceiptReturnPickerColumnHelper.display({
      id: 'image',
      header: 'Ảnh',
      meta: { headerClassName: 'w-16 text-center' },
      cell: ({ row }) => (
        <ItemImageCell image={row.original.image} name={row.original.name} />
      ),
    }),
    inventoryReceiptReturnPickerColumnHelper.display({
      id: 'supply',
      header: itemHeader,
      meta: { headerClassName: 'min-w-56' },
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-medium text-foreground">
            {row.original.name}
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            {row.original.code}
          </p>
        </div>
      ),
    }),
    inventoryReceiptReturnPickerColumnHelper.accessor((row) => row.unit.name, {
      id: 'unit',
      header: 'ĐVT',
      meta: { headerClassName: 'min-w-16' },
      cell: ({ getValue }) => <span className="text-xs">{getValue()}</span>,
    }),
    inventoryReceiptReturnPickerColumnHelper.accessor('onHand', {
      header: 'Tồn thực tế',
      meta: {
        headerClassName: 'min-w-24 text-right',
        cellClassName: 'text-right text-xs font-medium tabular-nums',
      },
      cell: ({ getValue }) => quantityFormatter.format(getValue() ?? 0),
    }),
  ]);
}
