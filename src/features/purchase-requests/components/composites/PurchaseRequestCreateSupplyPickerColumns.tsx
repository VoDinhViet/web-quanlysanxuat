import { createColumnHelper } from '@tanstack/react-table';
import { PurchaseRequestItemImageCell } from '@/components/shared/primitives/PurchaseRequestItemImageCell';

import { Checkbox } from '@/components/ui/checkbox';
import type { appTableFeatures } from '@/lib/table-features';
import type { Supply } from '@/lib/types/supply.type';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

const purchaseRequestSupplyPickerColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  Supply
>();

type BuildPurchaseRequestSupplyPickerColumnsArgs = {
  pickedIds: Set<string>;
  disabled: boolean;
  allChecked: boolean;
  onToggleRow: (row: Supply) => void;
  onToggleAll: (checked: boolean) => void;
};

// Own useReactTable columns, independent of the shared DataTable
// (src/components/shared/DataTable.tsx) — DataTable has no notion of row selection, same
// reasoning as purchase-quotations' CreateQuotationItemsPickerColumns.tsx (the repo's other
// checkbox-column picker). No shared "select column" helper exists either — every one of these
// tables closes over its own checked/disabled state.
export function buildPurchaseRequestSupplyPickerColumns({
  pickedIds,
  disabled,
  allChecked,
  onToggleRow,
  onToggleAll,
}: BuildPurchaseRequestSupplyPickerColumnsArgs) {
  return purchaseRequestSupplyPickerColumnHelper.columns([
    purchaseRequestSupplyPickerColumnHelper.display({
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
    purchaseRequestSupplyPickerColumnHelper.display({
      id: 'image',
      header: 'Ảnh',
      meta: {
        headerClassName: 'w-14 text-center',
        cellClassName: 'text-center',
      },
      cell: ({ row }) => (
        <PurchaseRequestItemImageCell
          image={row.original.image}
          name={row.original.name}
        />
      ),
    }),
    purchaseRequestSupplyPickerColumnHelper.display({
      id: 'supply',
      header: 'Vật tư',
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
    purchaseRequestSupplyPickerColumnHelper.accessor((row) => row.unit.name, {
      id: 'unit',
      header: 'ĐVT',
      meta: { headerClassName: 'min-w-16' },
      cell: ({ getValue }) => <span className="text-xs">{getValue()}</span>,
    }),
    purchaseRequestSupplyPickerColumnHelper.accessor('minStock', {
      header: 'Định mức tồn',
      meta: {
        headerClassName: 'min-w-28 text-right',
        cellClassName: 'text-right',
      },
      cell: ({ getValue }) => (
        <span className="text-xs tabular-nums">
          {quantityFormatter.format(getValue())}
        </span>
      ),
    }),
    purchaseRequestSupplyPickerColumnHelper.accessor(
      (row) => row.customer?.name ?? '—',
      {
        id: 'customer',
        header: 'Khách hàng',
        meta: { headerClassName: 'min-w-32' },
        cell: ({ getValue }) => (
          <span className="text-xs text-muted-foreground">{getValue()}</span>
        ),
      },
    ),
  ]);
}
