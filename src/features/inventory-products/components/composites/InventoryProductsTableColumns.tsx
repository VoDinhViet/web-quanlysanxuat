import { createColumnHelper } from '@tanstack/react-table';
import {
  InventoryProductActionsCell,
  ProductImageCell,
  QuantityCell,
} from '@/features/inventory-products/components/primitives/InventoryProductTableCells';
import type { appTableFeatures } from '@/lib/table-features';
import type { ProductInventoryItem } from '@/lib/types/inventory-product.type';

const col = createColumnHelper<typeof appTableFeatures, ProductInventoryItem>();

// A right-aligned header with a static formula sub-line — same shape inventory-supplies uses for
// its own quantity columns.
function QuantityColumnHeader({
  label,
  formula,
}: {
  label: string;
  formula: string;
}) {
  return (
    <div className="flex flex-col items-end text-right">
      <span>{label}</span>
      <span className="text-xs font-normal text-muted-foreground/80">
        ({formula})
      </span>
    </div>
  );
}

export const inventoryProductsColumns = col.columns([
  col.display({
    id: 'stt',
    header: 'STT',
    meta: {
      headerClassName: 'w-11 min-w-11 text-center',
      cellClassName: 'text-center text-muted-foreground font-mono text-xs',
    },
    cell: ({ row }) => row.index + 1,
  }),

  col.display({
    id: 'image',
    header: 'Ảnh',
    meta: {
      headerClassName: 'w-14 min-w-14 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ row }) => <ProductImageCell product={row.original} />,
  }),

  col.accessor('code', {
    header: 'Mã thành phẩm',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ getValue }) => (
      <span className="font-mono text-xs font-medium text-primary">
        {getValue()}
      </span>
    ),
  }),

  col.accessor('name', {
    header: 'Tên thành phẩm',
    meta: { headerClassName: 'min-w-36' },
  }),

  col.accessor('revision', {
    header: 'Rev',
    meta: {
      headerClassName: 'min-w-16 text-center',
      cellClassName: 'text-center font-mono text-xs',
    },
  }),

  col.accessor((row) => row.unit.name, {
    id: 'unit',
    header: 'ĐVT',
    meta: {
      headerClassName: 'min-w-16 text-center',
      cellClassName: 'text-center text-xs',
    },
  }),

  col.accessor('onHand', {
    header: () => (
      <QuantityColumnHeader label="Tồn thực tế" formula="Σ nhập - Σ xuất" />
    ),
    meta: {
      headerClassName: 'min-w-36 text-right',
      cellClassName: 'text-right',
    },
    cell: ({ getValue }) => <QuantityCell value={getValue()} variant="blue" />,
  }),

  col.accessor('okOnHand', {
    header: 'Tồn OK',
    meta: {
      headerClassName: 'min-w-24 text-right',
      cellClassName: 'text-right',
    },
    cell: ({ getValue }) => <QuantityCell value={getValue()} variant="green" />,
  }),

  col.accessor('ngOnHand', {
    header: 'Tồn NG',
    meta: {
      headerClassName: 'min-w-24 text-right',
      cellClassName: 'text-right',
    },
    cell: ({ getValue }) => (
      <QuantityCell value={getValue()} variant="orange" />
    ),
  }),

  col.accessor('reserved', {
    header: () => (
      <QuantityColumnHeader
        label="Đã giữ"
        formula="Lệnh xuất hàng (DO) đang chờ duyệt/giao"
      />
    ),
    meta: {
      headerClassName: 'min-w-32 text-right',
      cellClassName: 'text-right',
    },
    cell: ({ getValue }) => (
      <QuantityCell value={getValue()} variant="orange" />
    ),
  }),

  col.accessor('available', {
    header: () => (
      <QuantityColumnHeader
        label="Tồn TP khả dụng"
        formula="Tồn thực tế - Đã giữ - BOM"
      />
    ),
    meta: {
      headerClassName: 'min-w-44 text-right',
      cellClassName: 'text-right',
    },
    cell: ({ getValue }) => (
      <QuantityCell value={getValue()} variant="available" />
    ),
  }),

  col.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-20 text-center',
      cellClassName: 'text-center font-normal',
    },
    cell: ({ row }) => <InventoryProductActionsCell product={row.original} />,
  }),
]);
