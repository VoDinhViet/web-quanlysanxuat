import { createColumnHelper } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';
import {
  ProductionJobStatusBadge,
  ProductionJobWarningBadge,
} from '@/features/production-jobs/components/primitives/ProductionJobBadges';
import {
  ProductImageCell,
  ProductionJobActionsCell,
} from '@/features/production-jobs/components/primitives/ProductionJobTableCells';
import type { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import { formatNcrJobMarker } from '@/lib/types/ncr.type';
import type { ProductionJob } from '@/lib/types/production-job.type';

const productionJobColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  ProductionJob
>();

const baseProductionJobColumns = [
  productionJobColumnHelper.display({
    id: 'image',
    header: 'Hình',
    meta: { headerClassName: 'w-16' },
    cell: ({ row }) => <ProductImageCell image={row.original.image} />,
  }),
  productionJobColumnHelper.accessor((row) => row.customer?.name ?? '—', {
    id: 'customer',
    header: 'KH',
    meta: { headerClassName: 'min-w-36' },
  }),
  productionJobColumnHelper.accessor((row) => row.buyerPoNo ?? '—', {
    id: 'buyerPoNo',
    header: 'PO',
    meta: { headerClassName: 'min-w-24' },
    cell: ({ getValue, row }) => (
      <div className="flex flex-col">
        <span className="font-mono">{getValue()}</span>
        {row.original.ncrAction && (
          <span className="text-xs font-medium text-destructive">
            {formatNcrJobMarker(row.original.ncrAction)}
          </span>
        )}
      </div>
    ),
  }),
  productionJobColumnHelper.accessor('code', {
    header: 'JOB',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ getValue }) => (
      <span className="font-mono font-medium text-primary">{getValue()}</span>
    ),
  }),
  productionJobColumnHelper.accessor((row) => row.item.code, {
    id: 'itemCode',
    header: 'Mã SP',
    meta: { headerClassName: 'min-w-24' },
    cell: ({ getValue }) => <span className="font-mono">{getValue()}</span>,
  }),
  productionJobColumnHelper.accessor((row) => row.item.name, {
    id: 'itemName',
    header: 'Tên sản phẩm',
    meta: { headerClassName: 'min-w-48' },
  }),
  productionJobColumnHelper.accessor((row) => row.item.revision, {
    id: 'revision',
    header: 'Rev',
    meta: {
      headerClassName: 'min-w-16 text-center',
      cellClassName: 'text-center font-mono',
    },
  }),
  productionJobColumnHelper.accessor('quantity', {
    header: 'Qty (PO)',
    meta: {
      headerClassName: 'min-w-20 text-center',
      cellClassName: 'text-center',
    },
  }),
  productionJobColumnHelper.accessor('orderDate', {
    header: 'Ngày đặt hàng',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),
  productionJobColumnHelper.accessor('dueDate', {
    header: 'Ngày giao hàng',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => {
      const dueDate = getValue();

      return dueDate === null
        ? '—'
        : format(parseISO(dueDate, { in: vnZone }), 'dd/MM/yyyy');
    },
  }),
  productionJobColumnHelper.display({
    id: 'warning',
    header: 'Cảnh báo',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ row }) => (
      <ProductionJobWarningBadge
        dueDate={row.original.dueDate}
        status={row.original.status}
      />
    ),
  }),
  productionJobColumnHelper.accessor('status', {
    header: 'Trạng thái',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => <ProductionJobStatusBadge status={getValue()} />,
  }),
  productionJobColumnHelper.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-24 text-center',
      cellClassName: 'font-normal',
    },
    cell: ({ row }) => (
      <ProductionJobActionsCell productionJobId={row.original.id} />
    ),
  }),
];

export type BuildProductionJobColumnsOptions = {
  selectedJobIds: Set<string>;
  onToggleJob: (job: ProductionJob) => void;
  onToggleAll: (checked: boolean) => void;
  allChecked: boolean;
  isIndeterminate: boolean;
  // Biểu mẫu kế hoạch chỉ xuất được cho một khách hàng — đã tích Job của KH nào thì Job của KH
  // khác (hoặc Job chưa có KH) bị khoá.
  selectedCustomerId: string | undefined;
  hasSelectableRows: boolean;
};

// Base UI's checkbox exposes `data-disabled`, not the native `disabled` attribute the shared
// primitive's `disabled:` variants key off, so the dimmed look is applied here.
const disabledCheckboxClassName =
  'data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:opacity-40';

const otherCustomerHint = 'Job thuộc khách hàng khác với các Job đã chọn';
const noCustomerHint = 'Job chưa có khách hàng nên không xuất được biểu mẫu';

function getJobSelectionHint(
  job: ProductionJob,
  selectedCustomerId: string | undefined,
) {
  if (job.customer === null) return noCustomerHint;
  if (
    selectedCustomerId !== undefined &&
    job.customer.id !== selectedCustomerId
  ) {
    return otherCustomerHint;
  }
  return undefined;
}

export function buildProductionJobColumns(
  options: BuildProductionJobColumnsOptions,
) {
  return productionJobColumnHelper.columns([
    productionJobColumnHelper.display({
      id: 'select',
      header: () => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={options.allChecked}
            indeterminate={options.isIndeterminate}
            disabled={!options.hasSelectableRows}
            className={disabledCheckboxClassName}
            onCheckedChange={options.onToggleAll}
            aria-label="Chọn tất cả Job trên trang này"
          />
        </div>
      ),
      meta: {
        headerClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
        cellClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
      },
      cell: ({ row }) => {
        const hint = getJobSelectionHint(
          row.original,
          options.selectedCustomerId,
        );

        return (
          <div className="flex items-center justify-center" title={hint}>
            <Checkbox
              checked={options.selectedJobIds.has(row.original.id)}
              disabled={hint !== undefined}
              className={disabledCheckboxClassName}
              onCheckedChange={() => options.onToggleJob(row.original)}
              aria-label={`Chọn Job ${row.original.code}`}
            />
          </div>
        );
      },
    }),
    ...baseProductionJobColumns,
  ]);
}
