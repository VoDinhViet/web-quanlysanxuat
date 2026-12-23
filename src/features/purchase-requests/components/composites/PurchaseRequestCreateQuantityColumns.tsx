import type { AnyFormApi } from '@tanstack/react-form';
import { createColumnHelper } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';
import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { PurchaseRequestItemImageCell } from '@/components/shared/primitives/PurchaseRequestItemImageCell';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { PurchaseRequestItemFormValue } from '@/features/purchase-requests/schemas/purchase-request-item-form.schema';
import { decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';

const purchaseRequestQuantityColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  PurchaseRequestItemFormValue
>();

type BuildPurchaseRequestQuantityColumnsArgs = {
  form: AnyFormApi;
  onRemoveItem: (itemIndex: number) => void;
  disabled: boolean;
};

export function buildPurchaseRequestQuantityColumns({
  form,
  onRemoveItem,
  disabled,
}: BuildPurchaseRequestQuantityColumnsArgs) {
  return purchaseRequestQuantityColumnHelper.columns([
    purchaseRequestQuantityColumnHelper.display({
      id: 'index',
      header: 'STT',
      meta: { headerClassName: 'w-10' },
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    }),
    purchaseRequestQuantityColumnHelper.display({
      id: 'image',
      header: 'Ảnh',
      meta: {
        headerClassName: 'w-14 text-center',
        cellClassName: 'text-center',
      },
      cell: ({ row }) => (
        <PurchaseRequestItemImageCell
          image={row.original.itemImage}
          name={row.original.itemName}
        />
      ),
    }),
    purchaseRequestQuantityColumnHelper.accessor('itemCode', {
      header: 'Mã vật tư',
      meta: {
        headerClassName: 'w-32',
        cellClassName: 'font-mono text-primary',
      },
    }),
    purchaseRequestQuantityColumnHelper.accessor('itemName', {
      header: 'Tên vật tư',
    }),
    purchaseRequestQuantityColumnHelper.accessor('itemUnit', {
      header: 'ĐVT',
      meta: { headerClassName: 'w-16' },
    }),
    purchaseRequestQuantityColumnHelper.accessor('minStock', {
      header: 'Định mức tồn',
      meta: {
        headerClassName: 'w-28 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => decimalFormatter.format(getValue()),
    }),
    purchaseRequestQuantityColumnHelper.display({
      id: 'quantity',
      header: () => (
        <>
          Số lượng đề xuất <span className="text-destructive">*</span>
        </>
      ),
      meta: { headerClassName: 'w-40 text-right' },
      cell: ({ row }) => {
        const item = row.original;
        const quantityNumber = item.quantity ?? 0;
        const isBelowMinStock =
          quantityNumber > 0 && quantityNumber < item.minStock;

        return (
          <div>
            <NumericCellInput
              value={item.quantity}
              min={1}
              disabled={disabled}
              onValueChange={(value) =>
                form.setFieldValue(`items[${row.index}]`, {
                  ...item,
                  quantity: value,
                })
              }
            />
            {isBelowMinStock && (
              <p className="mt-1 text-right text-xs text-warning">
                Thấp hơn định mức tồn ({decimalFormatter.format(item.minStock)})
              </p>
            )}
          </div>
        );
      },
    }),
    purchaseRequestQuantityColumnHelper.display({
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-14 text-center',
        cellClassName: 'text-center',
      },
      cell: ({ row }) => (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={`Bỏ chọn dòng ${row.index + 1}`}
                className="text-muted-foreground hover:border-destructive/30 hover:text-destructive"
                disabled={disabled}
                onClick={() => onRemoveItem(row.index)}
              >
                <Trash2 className="size-3.5" />
              </Button>
            }
          />
          <TooltipContent>{`Bỏ chọn dòng ${row.index + 1}`}</TooltipContent>
        </Tooltip>
      ),
    }),
  ]);
}
