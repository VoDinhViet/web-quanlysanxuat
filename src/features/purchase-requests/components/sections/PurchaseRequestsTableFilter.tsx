import { useSuspenseQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Plus, RotateCw, Search } from 'lucide-react';
import { useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { DateRangePicker } from '@/components/shared/composites/DateRangePicker';
import { UserCombobox } from '@/components/shared/composites/UserCombobox';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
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
import { departmentOptionsQueryOptions } from '@/features/departments/api';
import type { PurchaseRequestStatus } from '@/lib/types/purchase-request.type';
import {
  PurchaseRequestArchiveState,
  purchaseRequestArchiveStateLabels,
  purchaseRequestStatusLabels,
} from '@/lib/types/purchase-request.type';
import { buildOptionsFromLabels, cn } from '@/lib/utils';

const statusFilterOptions = [
  { value: 'all', label: 'Tất cả' },
  ...buildOptionsFromLabels(purchaseRequestStatusLabels),
];

// Inside the "Đang dùng" tab only: all working requests, or just those that can be archived now.
const archivableFilterOptions = [
  { value: PurchaseRequestArchiveState.ACTIVE, label: 'Tất cả' },
  {
    value: PurchaseRequestArchiveState.ARCHIVABLE,
    label:
      purchaseRequestArchiveStateLabels[PurchaseRequestArchiveState.ARCHIVABLE],
  },
];

export function PurchaseRequestsTableFilter() {
  const search = useSearch({ from: '/(authed)/manage_/purchase-requests/' });
  const navigate = useNavigate({ from: '/manage/purchase-requests/' });
  const [q, setQ] = useState(search.q ?? '');
  const isArchivedTab =
    search.archiveState === PurchaseRequestArchiveState.ARCHIVED;

  // Reference list with a fixed key — the loader already prefetched it, resolves synchronously.
  const { data: departments } = useSuspenseQuery(
    departmentOptionsQueryOptions(),
  );
  const departmentOptions = [
    { value: 'all', label: 'Tất cả' },
    ...departments.map((department) => ({
      value: department.id,
      label: department.name,
    })),
  ];

  // Filters as the user types, 300ms after the last keystroke — same idiom as
  // ProductionJobsTableFilter.tsx. An empty term becomes `undefined` so the search
  // schema's `.optional()` drops `q` from the URL entirely.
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
      value === 'all' ? undefined : (value as PurchaseRequestStatus);
    void navigate({ search: (prev) => ({ ...prev, status, page: 1 }) });
  };

  const handleArchivableChange = (value: string) => {
    const archiveState =
      value === PurchaseRequestArchiveState.ACTIVE
        ? undefined
        : (value as PurchaseRequestArchiveState);
    void navigate({
      search: (prev) => ({ ...prev, archiveState, page: 1 }),
    });
  };

  const handleDateRangeChange = (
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

  const handleDepartmentChange = (value: string) => {
    const departmentId = value === 'all' ? undefined : value;
    void navigate({ search: (prev) => ({ ...prev, departmentId, page: 1 }) });
  };

  const handleRequesterChange = (requesterId?: string) => {
    void navigate({ search: (prev) => ({ ...prev, requesterId, page: 1 }) });
  };

  const resetFilters = () => {
    // Cancel first: a debounced call still in flight would re-apply the term the
    // user just cleared, ~300ms after the box goes blank.
    handleSearch.cancel();
    setQ('');
    void navigate({
      search: (prev) => {
        const {
          q: _q,
          status: _status,
          archiveState: _archiveState,
          departmentId: _departmentId,
          requesterId: _requesterId,
          createdStartDate: _createdStartDate,
          createdEndDate: _createdEndDate,
          ...rest
        } = prev;
        // The tab is not a filter: resetting keeps the archive tab, only drops "Đủ điều kiện".
        const archiveState = isArchivedTab
          ? PurchaseRequestArchiveState.ARCHIVED
          : undefined;
        return { ...rest, archiveState, page: 1 };
      },
    });
  };

  return (
    <div className="flex flex-col gap-4 bg-card px-4 py-4 lg:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
        <div
          className={cn(
            'grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2',
            isArchivedTab
              ? 'xl:grid-cols-[minmax(8rem,1fr)_minmax(12rem,1.5fr)_minmax(8rem,1fr)_minmax(10rem,1fr)_minmax(12rem,1.3fr)]'
              : 'xl:grid-cols-[minmax(8rem,1fr)_minmax(11rem,1fr)_minmax(12rem,1.5fr)_minmax(8rem,1fr)_minmax(10rem,1fr)_minmax(12rem,1.3fr)]',
          )}
        >
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="purchase-requests-status"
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
                id="purchase-requests-status"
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

          {!isArchivedTab && (
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="purchase-requests-archivable"
                className="text-xs font-medium text-muted-foreground"
              >
                Hiển thị
              </Label>
              <Select
                items={archivableFilterOptions}
                value={
                  search.archiveState ?? PurchaseRequestArchiveState.ACTIVE
                }
                onValueChange={(value) =>
                  value !== null && handleArchivableChange(value)
                }
              >
                <SelectTrigger
                  id="purchase-requests-archivable"
                  className="w-full text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {archivableFilterOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1.5 sm:col-span-2 xl:col-span-1">
            <Label
              htmlFor="purchase-requests-date-range"
              className="text-xs font-medium text-muted-foreground"
            >
              Ngày tạo
            </Label>
            <DateRangePicker
              id="purchase-requests-date-range"
              from={search.createdStartDate}
              to={search.createdEndDate}
              onChange={handleDateRangeChange}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="purchase-requests-department"
              className="text-xs font-medium text-muted-foreground"
            >
              Bộ phận
            </Label>
            <Select
              items={departmentOptions}
              value={search.departmentId ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleDepartmentChange(value)
              }
            >
              <SelectTrigger
                id="purchase-requests-department"
                className="w-full text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {departmentOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="purchase-requests-requester"
              className="text-xs font-medium text-muted-foreground"
            >
              Người đề xuất
            </Label>
            <UserCombobox
              id="purchase-requests-requester"
              selectedUserId={search.requesterId}
              onSelectUser={handleRequesterChange}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2 xl:col-span-1">
            <Label
              htmlFor="purchase-requests-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="purchase-requests-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Tìm kiếm: Mã PR, PO, Job, Vật tư, Người đề xuất..."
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

          <RoutePermissionGate route="/manage/purchase-requests/create">
            <LinkButton
              to="/manage/purchase-requests/create"
              className="text-xs"
            >
              <Plus className="size-4" />
              Tạo đề xuất mua hàng (Manual)
            </LinkButton>
          </RoutePermissionGate>
        </div>
      </div>
    </div>
  );
}
