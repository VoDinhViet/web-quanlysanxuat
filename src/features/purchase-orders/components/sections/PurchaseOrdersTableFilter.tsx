import { useSuspenseQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { RotateCw, Search } from 'lucide-react';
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
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';
import type { PurchaseOrderProgress } from '@/lib/types/purchase-order.type';
import { purchaseOrderProgressLabels } from '@/lib/types/purchase-order.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusFilterOptions = [
  { value: 'all', label: 'Tất cả' },
  ...buildOptionsFromLabels(purchaseOrderProgressLabels),
];

const overdueFilterOptions = [
  { value: 'all', label: 'Tất cả' },
  { value: 'overdue', label: 'Trễ hạn' },
];

export function PurchaseOrdersTableFilter() {
  const search = useSearch({ from: '/(authed)/manage_/purchase-orders/' });
  const navigate = useNavigate({ from: '/manage/purchase-orders/' });
  const [q, setQ] = useState(search.q ?? '');

  // The route loader already prefetches this — resolves synchronously off cache.
  const { data: suppliers } = useSuspenseQuery(supplierOptionsQueryOptions());
  const supplierFilterOptions = [
    { value: 'all', label: 'Tất cả' },
    ...suppliers.map((supplier) => ({
      value: supplier.id,
      label: supplier.name,
    })),
  ];

  // Filters as the user types, 300ms after the last keystroke — same idiom as
  // PurchaseLedgerTableFilter.tsx.
  const handleSearch = useDebounceCallback((term: string) => {
    const trimmed = term.trim();
    void navigate({
      search: (prev) => ({
        ...prev,
        q: trimmed.length > 0 ? trimmed : undefined,
        page: 1,
      }),
      replace: true,
    });
  }, 300);

  const handleProgressChange = (value: string) => {
    const progress =
      value === 'all' ? undefined : (value as PurchaseOrderProgress);
    void navigate({ search: (prev) => ({ ...prev, progress, page: 1 }) });
  };

  const handleOverdueChange = (value: string) => {
    const isOverdue = value === 'overdue' || undefined;
    void navigate({ search: (prev) => ({ ...prev, isOverdue, page: 1 }) });
  };

  const handleSupplierChange = (value: string) => {
    const supplierId = value === 'all' ? undefined : value;
    void navigate({ search: (prev) => ({ ...prev, supplierId, page: 1 }) });
  };

  const handleOrderDateRangeChange = (
    startDate: string | undefined,
    endDate: string | undefined,
  ) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        startDate,
        endDate,
        page: 1,
      }),
    });
  };

  const resetFilters = () => {
    // Cancel first: a debounced call still in flight would re-apply the term the user just
    // cleared, ~300ms after the box goes blank.
    handleSearch.cancel();
    setQ('');
    void navigate({
      search: (prev) => {
        const {
          q: _q,
          progress: _progress,
          isOverdue: _isOverdue,
          supplierId: _supplierId,
          startDate: _startDate,
          endDate: _endDate,
          ...rest
        } = prev;
        return { ...rest, page: 1 };
      },
    });
  };

  return (
    <div className="flex flex-col gap-4 bg-card px-4 py-4 lg:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
        <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(9rem,1fr)_minmax(8rem,0.7fr)_minmax(11rem,1fr)_minmax(14rem,1.3fr)_minmax(14rem,1.4fr)]">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="purchase-orders-status"
              className="text-xs font-medium text-muted-foreground"
            >
              Trạng thái
            </Label>
            <Select
              items={statusFilterOptions}
              value={search.progress ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleProgressChange(value)
              }
            >
              <SelectTrigger
                id="purchase-orders-status"
                className="w-full text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusFilterOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="purchase-orders-overdue"
              className="text-xs font-medium text-muted-foreground"
            >
              Hạn giao
            </Label>
            <Select
              items={overdueFilterOptions}
              value={search.isOverdue ? 'overdue' : 'all'}
              onValueChange={(value) =>
                value !== null && handleOverdueChange(value)
              }
            >
              <SelectTrigger
                id="purchase-orders-overdue"
                className="w-full text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {overdueFilterOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="purchase-orders-supplier"
              className="text-xs font-medium text-muted-foreground"
            >
              NCC
            </Label>
            <Select
              items={supplierFilterOptions}
              value={search.supplierId ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleSupplierChange(value)
              }
            >
              <SelectTrigger
                id="purchase-orders-supplier"
                className="w-full text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {supplierFilterOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="purchase-orders-date-range"
              className="text-xs font-medium text-muted-foreground"
            >
              Ngày đặt
            </Label>
            <DateRangePicker
              id="purchase-orders-date-range"
              from={search.startDate}
              to={search.endDate}
              onChange={handleOrderDateRangeChange}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2 xl:col-span-1">
            <Label
              htmlFor="purchase-orders-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="purchase-orders-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Tìm mã PO, mã/tên VT, PR nguồn..."
                value={q}
                onChange={(event) => {
                  setQ(event.target.value);
                  handleSearch(event.target.value);
                }}
              />
              <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2 lg:ml-auto lg:w-auto lg:self-end">
          <Button
            type="button"
            variant="outline"
            className="text-xs"
            onClick={resetFilters}
          >
            <RotateCw className="size-4" />
            Làm mới
          </Button>
        </div>
      </div>
    </div>
  );
}
