import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Download, Plus, RotateCw, Search } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';
import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import { DateRangePicker } from '@/components/shared/composites/DateRangePicker';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button, LinkButton } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { exportPaymentRequests } from '@/features/payment-requests/api/server-functions/export-payment-requests.api';
import { useGetSupplierOptions } from '@/features/suppliers/api';
import { downloadBase64File, XLSX_MIME_TYPE } from '@/lib/download-file';
import { EXPORT_ROW_LIMIT } from '@/lib/export';
import type { PaymentRequestStatus } from '@/lib/types/payment-request.type';
import { paymentRequestStatusLabels } from '@/lib/types/payment-request.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusOptions = [
  { value: 'all', label: 'Tất cả' },
  ...buildOptionsFromLabels(paymentRequestStatusLabels),
];

const urgencyOptions = [
  { value: 'all', label: 'Tất cả' },
  { value: 'urgent', label: 'Gấp' },
  { value: 'normal', label: 'Bình thường' },
];

const warningOptions = [
  { value: 'all', label: 'Tất cả' },
  { value: 'stale-rejection', label: 'Từ chối quá hạn' },
];

function urgencyFilterValue(isUrgent: boolean | undefined): string {
  if (isUrgent === undefined) return 'all';
  return isUrgent ? 'urgent' : 'normal';
}

type PaymentRequestsTableFilterProps = {
  totalRecords: number;
};

export function PaymentRequestsTableFilter({
  totalRecords,
}: PaymentRequestsTableFilterProps) {
  const search = useSearch({ from: '/(authed)/manage_/payment-requests/' });
  const navigate = useNavigate({ from: '/manage/payment-requests/' });
  const [q, setQ] = useState(search.q ?? '');
  const [poCode, setPoCode] = useState(search.poCode ?? '');

  const exportPaymentRequestsFn = useServerFn(exportPaymentRequests);
  const { mutateAsync: exportExcel, isPending: isExporting } = useMutation({
    mutationFn: () => exportPaymentRequestsFn({ data: search }),
  });

  const handleExport = () => {
    toast.promise(
      exportExcel().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, XLSX_MIME_TYPE);
      }),
      {
        loading: 'Đang xuất file Excel đề nghị thanh toán...',
        success: 'Đã xuất file Excel đề nghị thanh toán',
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

  const supplierSearch = useGetSupplierOptions();

  const navigateSearchTerm = (key: 'q' | 'poCode') => (term: string) => {
    const trimmed = term.trim();
    void navigate({
      search: (prev) => ({
        ...prev,
        [key]: trimmed.length > 0 ? trimmed : undefined,
        page: 1,
      }),
      replace: true,
    });
  };

  const handleSearch = useDebounceCallback(navigateSearchTerm('q'), 300);
  const handlePoCodeSearch = useDebounceCallback(
    navigateSearchTerm('poCode'),
    300,
  );

  const handleStatusChange = (value: string) => {
    const status =
      value === 'all' ? undefined : (value as PaymentRequestStatus);
    void navigate({ search: (prev) => ({ ...prev, status, page: 1 }) });
  };

  const handleUrgencyChange = (value: string) => {
    const isUrgent = value === 'all' ? undefined : value === 'urgent';
    void navigate({ search: (prev) => ({ ...prev, isUrgent, page: 1 }) });
  };

  const handleWarningChange = (value: string) => {
    const isStaleRejection = value === 'stale-rejection' || undefined;
    void navigate({
      search: (prev) => ({ ...prev, isStaleRejection, page: 1 }),
    });
  };

  const handleDateRangeChange = (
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
    handleSearch.cancel();
    handlePoCodeSearch.cancel();
    setQ('');
    setPoCode('');
    void navigate({
      search: (prev) => {
        const {
          q: _q,
          status: _status,
          isUrgent: _isUrgent,
          isStaleRejection: _isStaleRejection,
          supplierId: _supplierId,
          poCode: _poCode,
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
        <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-[minmax(12rem,1.2fr)_minmax(14rem,1.6fr)_minmax(8rem,0.8fr)_minmax(8rem,0.8fr)_minmax(8rem,0.7fr)_minmax(9rem,0.8fr)_minmax(12rem,1.2fr)]">
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <Label
              htmlFor="pr-date-range"
              className="text-xs font-medium text-muted-foreground"
            >
              Từ ngày – Đến ngày
            </Label>
            <DateRangePicker
              id="pr-date-range"
              from={search.startDate}
              to={search.endDate}
              onChange={handleDateRangeChange}
            />
          </div>

          <div className="flex flex-col gap-1.5 lg:col-span-2 2xl:col-span-1">
            <Label
              htmlFor="pr-supplier"
              className="text-xs font-medium text-muted-foreground"
            >
              Nhà cung cấp
            </Label>
            <ComboboxField
              id="pr-supplier"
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

          <div className="space-y-1.5">
            <Label
              htmlFor="pr-po-code"
              className="text-xs font-medium text-muted-foreground"
            >
              Mã PO
            </Label>
            <Input
              id="pr-po-code"
              className="text-xs placeholder:text-muted-foreground/75"
              placeholder="PO2405-012..."
              value={poCode}
              onChange={(event) => {
                setPoCode(event.target.value);
                handlePoCodeSearch(event.target.value);
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="pr-status"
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
              <SelectTrigger id="pr-status" className="w-full text-xs">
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

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="pr-urgency"
              className="text-xs font-medium text-muted-foreground"
            >
              Mức độ
            </Label>
            <Select
              items={urgencyOptions}
              value={urgencyFilterValue(search.isUrgent)}
              onValueChange={(value) =>
                value !== null && handleUrgencyChange(value)
              }
            >
              <SelectTrigger id="pr-urgency" className="w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {urgencyOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="pr-warning"
              className="text-xs font-medium text-muted-foreground"
            >
              Cảnh báo
            </Label>
            <Select
              items={warningOptions}
              value={search.isStaleRejection ? 'stale-rejection' : 'all'}
              onValueChange={(value) =>
                value !== null && handleWarningChange(value)
              }
            >
              <SelectTrigger id="pr-warning" className="w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {warningOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <Label
              htmlFor="pr-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="pr-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Mã YCTT, Mã PO, Số hóa đơn..."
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

          <Button
            type="button"
            variant="outline"
            className="text-xs"
            onClick={resetFilters}
          >
            <RotateCw className="size-4" />
            Xóa bộ lọc
          </Button>

          <PermissionGate permission="purchasing:create">
            <LinkButton
              to="/manage/payment-requests/create"
              className="text-xs"
            >
              <Plus className="size-4" />
              Tạo YCTT
            </LinkButton>
          </PermissionGate>
        </div>
      </div>
    </div>
  );
}
