import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Download, RotateCw, Search } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';
import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import { DateRangePicker } from '@/components/shared/composites/DateRangePicker';
import { UserCombobox } from '@/components/shared/composites/UserCombobox';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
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
import { exportPurchaseLedger } from '@/features/purchase-ledger/api/server-functions/export-purchase-ledger.api';
import { useGetSupplierOptions } from '@/features/suppliers/api';
import { downloadBase64File, XLSX_MIME_TYPE } from '@/lib/download-file';
import { EXPORT_ROW_LIMIT } from '@/lib/export';
import type { PurchaseLedgerStatus } from '@/lib/types/purchase-ledger.type';
import { purchaseLedgerStatusLabels } from '@/lib/types/purchase-ledger.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusFilterOptions = [
  { value: 'all', label: 'Tất cả' },
  ...buildOptionsFromLabels(purchaseLedgerStatusLabels),
];

type PurchaseLedgerTableFilterProps = {
  totalRecords: number;
};

export function PurchaseLedgerTableFilter({
  totalRecords,
}: PurchaseLedgerTableFilterProps) {
  const search = useSearch({ from: '/(authed)/manage_/purchase-ledger/' });
  const navigate = useNavigate({ from: '/manage/purchase-ledger/' });
  const [q, setQ] = useState(search.q ?? '');

  const supplierSearch = useGetSupplierOptions();

  const exportPurchaseLedgerFn = useServerFn(exportPurchaseLedger);
  const { mutateAsync: exportExcel, isPending: isExporting } = useMutation({
    mutationFn: () => exportPurchaseLedgerFn({ data: search }),
  });

  const handleExport = () => {
    toast.promise(
      exportExcel().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, XLSX_MIME_TYPE);
      }),
      {
        loading: 'Đang xuất file Excel sổ theo dõi mua hàng...',
        success: 'Đã xuất file Excel sổ theo dõi mua hàng',
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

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

  const handleStatusChange = (value: string) => {
    const status =
      value === 'all' ? undefined : (value as PurchaseLedgerStatus);
    void navigate({ search: (prev) => ({ ...prev, status, page: 1 }) });
  };

  const handleRequesterChange = (requesterId?: string) => {
    void navigate({ search: (prev) => ({ ...prev, requesterId, page: 1 }) });
  };

  const handleCreatedDateRangeChange = (
    createdStartDate: string | undefined,
    createdEndDate: string | undefined,
  ) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        createdStartDate,
        createdEndDate,
        page: 1,
      }),
    });
  };

  const handleNeededDateRangeChange = (
    neededStartDate: string | undefined,
    neededEndDate: string | undefined,
  ) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        neededStartDate,
        neededEndDate,
        page: 1,
      }),
    });
  };

  const resetFilters = () => {
    handleSearch.cancel();
    setQ('');
    void navigate({
      search: (prev) => {
        const {
          q: _q,
          status: _status,
          requesterId: _requesterId,
          supplierId: _supplierId,
          createdStartDate: _createdStartDate,
          createdEndDate: _createdEndDate,
          neededStartDate: _neededStartDate,
          neededEndDate: _neededEndDate,
          ...rest
        } = prev;
        return { ...rest, page: 1 };
      },
    });
  };

  return (
    <div className="flex flex-col gap-4 bg-card px-4 py-4 lg:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
        <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-[minmax(8rem,1fr)_minmax(14rem,1.2fr)_minmax(14rem,1.2fr)_minmax(11rem,1fr)_minmax(14rem,1.4fr)_minmax(11rem,1fr)]">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="purchase-ledger-status"
              className="text-xs font-medium text-muted-foreground"
            >
              Trạng thái
            </Label>
            <Select
              items={statusFilterOptions}
              value={search.status ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleStatusChange(value)
              }
            >
              <SelectTrigger
                id="purchase-ledger-status"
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

          <div className="space-y-1.5">
            <Label
              htmlFor="purchase-ledger-created-range"
              className="text-xs font-medium text-muted-foreground"
            >
              Ngày tạo PR
            </Label>
            <DateRangePicker
              id="purchase-ledger-created-range"
              from={search.createdStartDate}
              to={search.createdEndDate}
              onChange={handleCreatedDateRangeChange}
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="purchase-ledger-needed-range"
              className="text-xs font-medium text-muted-foreground"
            >
              Ngày cần
            </Label>
            <DateRangePicker
              id="purchase-ledger-needed-range"
              from={search.neededStartDate}
              to={search.neededEndDate}
              onChange={handleNeededDateRangeChange}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="purchase-ledger-requester"
              className="text-xs font-medium text-muted-foreground"
            >
              Người đề xuất
            </Label>
            <UserCombobox
              id="purchase-ledger-requester"
              selectedUserId={search.requesterId}
              onSelectUser={handleRequesterChange}
            />
          </div>

          <div className="flex flex-col gap-1.5 lg:col-span-2 2xl:col-span-1">
            <Label
              htmlFor="purchase-ledger-supplier"
              className="text-xs font-medium text-muted-foreground"
            >
              Nhà cung cấp
            </Label>
            <ComboboxField
              id="purchase-ledger-supplier"
              placeholder="Chọn NCC..."
              className="text-xs"
              value={search.supplierId}
              initialOption={supplierSearch.options.find(
                (option) => option.value === search.supplierId,
              )}
              options={supplierSearch.options}
              onSearchChange={supplierSearch.onSearchChange}
              isPending={supplierSearch.isFetching}
              onValueChange={(supplierId) =>
                void navigate({
                  search: (prev) => ({ ...prev, supplierId, page: 1 }),
                })
              }
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <Label
              htmlFor="purchase-ledger-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="purchase-ledger-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Tìm theo Mã PR, mã/tên vật tư..."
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

          {totalRecords > EXPORT_ROW_LIMIT ? (
            <DisabledAction
              label="Xuất Excel"
              hint="quá 10.000 dòng, hãy thu hẹp bộ lọc"
              size="default"
              className="text-xs"
            >
              <Download className="size-4" />
              Xuất Excel
            </DisabledAction>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="text-xs"
              disabled={isExporting}
              onClick={handleExport}
            >
              <Download className="size-4" />
              {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
