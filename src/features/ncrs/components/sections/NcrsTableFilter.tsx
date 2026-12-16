import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { ListFilter, Plus, RotateCw, Search } from 'lucide-react';
import { useState } from 'react';
import { useDebounceCallback, useDebounceValue } from 'usehooks-ts';

import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import { DateRangePicker } from '@/components/shared/composites/DateRangePicker';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button, LinkButton } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { departmentOptionsQueryOptions } from '@/features/departments/api';
import { useGetProductionJobOptions } from '@/features/production-jobs/api';
import { productionOrdersQueryOptions } from '@/features/production-orders/api';
import type { NcrStatus, NcrType } from '@/lib/types/ncr.type';
import { ncrStatusLabels, ncrTypeLabels } from '@/lib/types/ncr.type';
import type { SelectOption } from '@/lib/utils';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusOptions: SelectOption[] = [
  { value: 'all', label: 'Tất cả trạng thái' },
  ...buildOptionsFromLabels(ncrStatusLabels),
];

const typeOptions: SelectOption[] = [
  { value: 'all', label: 'Tất cả loại' },
  ...buildOptionsFromLabels(ncrTypeLabels),
];

export function NcrsTableFilter() {
  const search = useSearch({ from: '/(authed)/manage_/ncrs/' });
  const navigate = useNavigate({ from: '/manage/ncrs/' });

  const [q, setQ] = useState(search.q ?? '');

  // Filters inside the "Bộ lọc" popover, counted so the closed button shows they are active.
  const activeFilterCount = [
    search.type,
    search.departmentId,
    search.productionOrderId,
    search.productionJobId,
  ].filter(Boolean).length;

  const { data: departments = [] } = useQuery(departmentOptionsQueryOptions());
  const departmentOptions: SelectOption[] = [
    { value: 'all', label: 'Tất cả bộ phận' },
    ...departments.map((department) => ({
      value: department.id,
      label: department.name,
    })),
  ];

  const [productionOrderKeyword, setProductionOrderKeyword] = useDebounceValue(
    '',
    300,
  );
  const { data: productionOrderOptions = [], isFetching: isOrdersFetching } =
    useQuery({
      ...productionOrdersQueryOptions({
        page: 1,
        limit: 50,
        q: productionOrderKeyword.trim() || undefined,
      }),
      select: (response) =>
        response.data.map((productionOrder) => ({
          value: productionOrder.id,
          // Only an unapproved order can lack a code.
          label: productionOrder.code ?? productionOrder.order.code,
        })),
    });
  // Every status: an NCR often belongs to a Job that has already finished.
  const jobSearch = useGetProductionJobOptions(null);

  const handleQChange = useDebounceCallback((term: string) => {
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

  const resetFilters = () => {
    handleQChange.cancel();
    setQ('');
    void navigate({ search: () => ({ page: 1, limit: search.limit }) });
  };

  return (
    <div className="flex flex-wrap items-end gap-3 bg-card px-4 py-4 lg:px-5">
      <div className="w-56 space-y-1.5">
        <Label
          htmlFor="ncr-q"
          className="text-xs font-medium text-muted-foreground"
        >
          Mã NCR
        </Label>
        <div className="relative">
          <Input
            id="ncr-q"
            className="pr-9 text-xs placeholder:text-muted-foreground/75"
            placeholder="Nhập mã NCR..."
            value={q}
            onChange={(event) => {
              setQ(event.target.value);
              handleQChange(event.target.value);
            }}
          />
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      <div className="flex w-40 flex-col gap-1.5">
        <Label
          htmlFor="ncr-status"
          className="text-xs font-medium text-muted-foreground"
        >
          Trạng thái
        </Label>
        <Select
          items={statusOptions}
          value={search.status ?? 'all'}
          onValueChange={(value) =>
            value !== null &&
            void navigate({
              search: (prev) => ({
                ...prev,
                status: value === 'all' ? undefined : (value as NcrStatus),
                page: 1,
              }),
            })
          }
        >
          <SelectTrigger id="ncr-status" className="w-full text-xs">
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

      <div className="flex w-64 flex-col gap-1.5">
        <Label
          htmlFor="ncr-created-date"
          className="text-xs font-medium text-muted-foreground"
        >
          Ngày lập
        </Label>
        <DateRangePicker
          id="ncr-created-date"
          from={search.createdStartDate}
          to={search.createdEndDate}
          onChange={(createdStartDate, createdEndDate) =>
            void navigate({
              search: (prev) => ({
                ...prev,
                createdStartDate,
                createdEndDate,
                page: 1,
              }),
            })
          }
        />
      </div>

      <Popover>
        <PopoverTrigger
          render={
            <Button type="button" variant="outline" className="text-xs">
              <ListFilter className="size-3.5" />
              Bộ lọc
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-primary/10 px-1.5 text-xs font-medium text-primary">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          }
        />
        <PopoverContent align="end" className="w-80 gap-3 sm:w-[30rem]">
          <p className="text-xs font-medium text-foreground">Bộ lọc</p>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex min-w-0 flex-col gap-1.5">
              <Label
                htmlFor="ncr-type"
                className="text-xs font-medium text-muted-foreground"
              >
                Loại NCR
              </Label>
              <Select
                items={typeOptions}
                value={search.type ?? 'all'}
                onValueChange={(value) =>
                  value !== null &&
                  void navigate({
                    search: (prev) => ({
                      ...prev,
                      type: value === 'all' ? undefined : (value as NcrType),
                      page: 1,
                    }),
                  })
                }
              >
                <SelectTrigger id="ncr-type" className="w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {typeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex min-w-0 flex-col gap-1.5">
              <Label
                htmlFor="ncr-department"
                className="text-xs font-medium text-muted-foreground"
              >
                Bộ phận phát sinh
              </Label>
              <Select
                items={departmentOptions}
                value={search.departmentId ?? 'all'}
                onValueChange={(value) =>
                  value !== null &&
                  void navigate({
                    search: (prev) => ({
                      ...prev,
                      departmentId: value === 'all' ? undefined : value,
                      page: 1,
                    }),
                  })
                }
              >
                <SelectTrigger id="ncr-department" className="w-full text-xs">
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

            <div className="flex min-w-0 flex-col gap-1.5">
              <Label
                htmlFor="ncr-production-order"
                className="text-xs font-medium text-muted-foreground"
              >
                Lệnh sản xuất
              </Label>
              <ComboboxField
                id="ncr-production-order"
                placeholder="Chọn LSX..."
                className="text-xs"
                value={search.productionOrderId}
                initialOption={productionOrderOptions.find(
                  (option) => option.value === search.productionOrderId,
                )}
                options={productionOrderOptions}
                onSearchChange={setProductionOrderKeyword}
                isPending={isOrdersFetching}
                onValueChange={(productionOrderId) =>
                  void navigate({
                    search: (prev) => ({ ...prev, productionOrderId, page: 1 }),
                  })
                }
              />
            </div>

            <div className="flex min-w-0 flex-col gap-1.5">
              <Label
                htmlFor="ncr-job"
                className="text-xs font-medium text-muted-foreground"
              >
                Job
              </Label>
              <ComboboxField
                id="ncr-job"
                placeholder="Chọn Job..."
                className="text-xs"
                value={search.productionJobId}
                initialOption={jobSearch.options.find(
                  (option) => option.value === search.productionJobId,
                )}
                options={jobSearch.options}
                onSearchChange={jobSearch.onSearchChange}
                isPending={jobSearch.isFetching}
                onValueChange={(productionJobId) =>
                  void navigate({
                    search: (prev) => ({ ...prev, productionJobId, page: 1 }),
                  })
                }
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <Button
        type="button"
        variant="outline"
        className="gap-1.5 text-xs"
        onClick={resetFilters}
      >
        <RotateCw className="size-3.5" />
        Xóa bộ lọc
      </Button>

      <PermissionGate permission="ncr:create">
        <LinkButton
          to="/manage/ncrs/create"
          className="ml-auto gap-1.5 text-xs"
        >
          <Plus className="size-3.5" />
          Tạo NCR
        </LinkButton>
      </PermissionGate>
    </div>
  );
}
