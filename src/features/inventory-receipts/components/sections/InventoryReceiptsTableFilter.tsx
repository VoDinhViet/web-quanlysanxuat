import { RotateCw, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { DateRangePicker } from '@/components/shared/composites/DateRangePicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { InventoryReceiptsSearchSchema } from '@/features/inventory-receipts/schemas/inventory-receipts-search.schema';
import type {
  InventoryReceiptStatus,
  InventoryReceiptType,
  ReceiptBillingStatus,
} from '@/lib/types/inventory-receipt.type';
import {
  inventoryReceiptStatusLabels,
  inventoryReceiptTypeLabels,
  receiptBillingStatusLabels,
} from '@/lib/types/inventory-receipt.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const receiptTypeOptions = [
  { value: 'all', label: 'Tất cả' },
  ...buildOptionsFromLabels(inventoryReceiptTypeLabels),
];

const statusOptions = [
  { value: 'all', label: 'Tất cả' },
  ...buildOptionsFromLabels(inventoryReceiptStatusLabels),
];

const billingStatusOptions = [
  { value: 'all', label: 'Tất cả' },
  ...buildOptionsFromLabels(receiptBillingStatusLabels),
];

type InventoryReceiptsFilters = Pick<
  InventoryReceiptsSearchSchema,
  'q' | 'receiptType' | 'status' | 'billingStatus' | 'startDate' | 'endDate'
>;

type InventoryReceiptsTableFilterProps = {
  search: InventoryReceiptsFilters;
  // The page owns the route, so it applies the patch to its own search params (and resets `page`).
  onSearchChange: (
    patch: Partial<InventoryReceiptsFilters>,
    replace?: boolean,
  ) => void;
  // The "create receipt" link differs per page (material vs finished goods), so each page passes its own.
  createAction: ReactNode;
  // Chỉ danh sách vật tư có nút xuất Excel; trang thành phẩm không truyền.
  exportAction?: ReactNode;
  // Only material receipts are paid through payment requests.
  showBillingStatus?: boolean;
};

export function InventoryReceiptsTableFilter({
  search,
  onSearchChange,
  createAction,
  exportAction,
  showBillingStatus = false,
}: InventoryReceiptsTableFilterProps) {
  const [q, setQ] = useState(search.q ?? '');

  const handleSearch = useDebounceCallback((term: string) => {
    const trimmed = term.trim();
    onSearchChange({ q: trimmed.length > 0 ? trimmed : undefined }, true);
  }, 300);

  const handleReceiptTypeChange = (value: string) => {
    onSearchChange({
      receiptType:
        value === 'all' ? undefined : (value as InventoryReceiptType),
    });
  };

  const handleStatusChange = (value: string) => {
    onSearchChange({
      status: value === 'all' ? undefined : (value as InventoryReceiptStatus),
    });
  };

  const handleBillingStatusChange = (value: string) => {
    onSearchChange({
      billingStatus:
        value === 'all' ? undefined : (value as ReceiptBillingStatus),
    });
  };

  const handleDateRangeChange = (
    startDate: string | undefined,
    endDate: string | undefined,
  ) => {
    onSearchChange({ startDate, endDate });
  };

  const resetFilters = () => {
    handleSearch.cancel();
    setQ('');
    onSearchChange({
      q: undefined,
      receiptType: undefined,
      status: undefined,
      billingStatus: undefined,
      startDate: undefined,
      endDate: undefined,
    });
  };

  return (
    <div className="flex flex-col gap-5 bg-card px-4 py-4 lg:px-5">
      {/* Filters section — DANH SÁCH PHIẾU NHẬP KHO */}
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
        <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
          {/* Search input */}
          <div className="space-y-1.5 sm:col-span-2 xl:col-span-1">
            <Label
              htmlFor="nk-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="nk-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Mã phiếu, mã/tên vật tư..."
                value={q}
                onChange={(event) => {
                  setQ(event.target.value);
                  handleSearch(event.target.value);
                }}
              />
              <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          {/* Select Loại phiếu */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="nk-receipt-type"
              className="text-xs font-medium text-muted-foreground"
            >
              Loại phiếu
            </Label>
            <Select
              items={receiptTypeOptions}
              value={search.receiptType ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleReceiptTypeChange(value)
              }
            >
              <SelectTrigger id="nk-receipt-type" className="w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {receiptTypeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Select Trạng thái */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="nk-status"
              className="text-xs font-medium text-muted-foreground"
            >
              Trạng thái
            </Label>
            <Select
              items={statusOptions}
              value={search.status ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleStatusChange(value)
              }
            >
              <SelectTrigger id="nk-status" className="w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {showBillingStatus && (
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="nk-billing-status"
                className="text-xs font-medium text-muted-foreground"
              >
                Thanh toán
              </Label>
              <Select
                items={billingStatusOptions}
                value={search.billingStatus ?? 'all'}
                onValueChange={(value) =>
                  value !== null && handleBillingStatusChange(value)
                }
              >
                <SelectTrigger
                  id="nk-billing-status"
                  className="w-full text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {billingStatusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* DateRangePicker Từ ngày - Đến ngày */}
          <div className="space-y-1.5">
            <Label
              htmlFor="nk-date-range"
              className="text-xs font-medium text-muted-foreground"
            >
              Từ ngày – Đến ngày
            </Label>
            <DateRangePicker
              id="nk-date-range"
              from={search.startDate}
              to={search.endDate}
              onChange={handleDateRangeChange}
            />
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2 lg:ml-auto lg:w-auto lg:self-end">
          {exportAction}

          <Button
            type="button"
            variant="outline"
            className="text-xs"
            onClick={resetFilters}
          >
            <RotateCw className="size-4" />
            Xóa bộ lọc
          </Button>

          {createAction}
        </div>
      </div>
    </div>
  );
}
