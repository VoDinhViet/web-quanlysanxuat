import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { sumBy } from 'lodash-es';
import { RotateCw, Search } from 'lucide-react';
import { useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { BusinessPartnerCombobox } from '@/components/shared/composites/BusinessPartnerCombobox';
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
import { productionExecutionOperationsQueryOptions } from '@/features/production-execution/api/options';
import { ALL_OPERATIONS } from '@/features/production-execution/schemas/production-execution-search.schema';
import type { ProductionOperationProgressStatus } from '@/lib/types/production-job.type';
import { productionOperationProgressStatusLabels } from '@/lib/types/production-job.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusFilterOptions = [
  { value: 'all', label: 'Tất cả' },
  ...buildOptionsFromLabels(productionOperationProgressStatusLabels),
];

// Cùng khuôn ProductionJobsTableFilter.tsx — reset chỉ xoá filter, giữ nguyên `operationId` (thẻ
// công đoạn đang chọn ở OperationPicker không phải một filter tuỳ chọn, đổi nó là đổi màn).
export function ProductionExecutionJobsTableFilter() {
  const search = useSearch({
    from: '/(authed)/manage_/production-execution/',
  });
  const navigate = useNavigate({ from: '/manage/production-execution/' });
  const [q, setQ] = useState(search.q ?? '');

  // Cùng query key với thẻ công đoạn nên React Query dùng chung cache, không gọi API thêm.
  const { data: operations = [] } = useQuery(
    productionExecutionOperationsQueryOptions({
      q: search.q,
      partnerId: search.partnerId,
      dueDateFrom: search.dueDateFrom,
      dueDateTo: search.dueDateTo,
      operationSort: search.operationSort,
    }),
  );
  const waitingPartCount =
    search.operationId === ALL_OPERATIONS
      ? sumBy(operations, 'waitingPartCount')
      : (operations.find(
          (operation) => operation.operationId === search.operationId,
        )?.waitingPartCount ?? 0);
  const isReadyFilterOn = search.ready === true;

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

  const handlePartnerChange = (value: string | undefined) => {
    void navigate({
      search: (prev) => ({ ...prev, partnerId: value, page: 1 }),
    });
  };

  const handleDateRangeChange = (
    dueDateFrom: string | undefined,
    dueDateTo: string | undefined,
  ) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        dueDateFrom,
        dueDateTo,
        page: 1,
      }),
    });
  };

  const handleStatusChange = (value: string) => {
    const operationStatus =
      value === 'all'
        ? undefined
        : (value as ProductionOperationProgressStatus);
    void navigate({
      search: (prev) => ({ ...prev, operationStatus, page: 1 }),
    });
  };

  const handleReadyToggle = () => {
    void navigate({
      search: (prev) => ({
        ...prev,
        ready: isReadyFilterOn ? undefined : true,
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
          operationStatus: _operationStatus,
          partnerId: _partnerId,
          dueDateFrom: _dueDateFrom,
          dueDateTo: _dueDateTo,
          ready: _ready,
          ...rest
        } = prev;
        return { ...rest, page: 1 };
      },
    });
  };

  return (
    <div className="flex flex-col gap-4 bg-card px-4 py-4 lg:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(14rem,1.3fr)_minmax(11rem,1.1fr)_minmax(14rem,1.3fr)_minmax(9rem,0.9fr)]">
          <div className="space-y-1.5 sm:col-span-2 xl:col-span-1">
            <Label
              htmlFor="production-execution-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="production-execution-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Tìm theo PO, Job, Sản phẩm..."
                value={q}
                onChange={(event) => {
                  setQ(event.target.value);
                  handleSearch(event.target.value);
                }}
              />
              <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="business-partner-combobox"
              className="text-xs font-medium text-muted-foreground"
            >
              Khách hàng
            </Label>
            <BusinessPartnerCombobox
              selectedPartnerId={search.partnerId}
              onSelectPartner={handlePartnerChange}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2 xl:col-span-1">
            <Label
              htmlFor="production-execution-date-range"
              className="text-xs font-medium text-muted-foreground"
            >
              Ngày giao hàng
            </Label>
            <DateRangePicker
              id="production-execution-date-range"
              from={search.dueDateFrom}
              to={search.dueDateTo}
              onChange={handleDateRangeChange}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="production-execution-status"
              className="text-xs font-medium text-muted-foreground"
            >
              Trạng thái
            </Label>
            <Select
              items={statusFilterOptions}
              value={search.operationStatus ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleStatusChange(value)
              }
            >
              <SelectTrigger
                id="production-execution-status"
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
        </div>

        <div className="flex items-center gap-2">
          {(waitingPartCount > 0 || isReadyFilterOn) && (
            <Button
              type="button"
              variant={isReadyFilterOn ? 'default' : 'outline'}
              aria-pressed={isReadyFilterOn}
              className="text-xs"
              onClick={handleReadyToggle}
            >
              Sẵn sàng · {waitingPartCount} chi tiết
            </Button>
          )}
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
