import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Plus, RotateCw, Search } from 'lucide-react';
import { useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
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
import { customerGroupOptionsQueryOptions } from '@/features/customers/api/options';
import type { CustomerStatus } from '@/lib/types/customer.type';
import { customerStatusLabels } from '@/lib/types/customer.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusOptions = buildOptionsFromLabels(customerStatusLabels);

export function CustomersTableFilter() {
  const search = useSearch({ from: '/(authed)/manage_/customers/' });
  const navigate = useNavigate({ from: '/manage/customers/' });

  const customerGroupOptionsQuery = useQuery(
    customerGroupOptionsQueryOptions(),
  );
  const [q, setQ] = useState(search.q ?? '');

  // `replace` is for the search box: it commits on every debounced keystroke, and
  // pushing each one would bury the pre-search page under a dozen history entries.
  // Discrete filters (the selects) stay on push so Back undoes them one by one.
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

  const handleGroupChange = (value: string) => {
    const customerGroupId = value === 'all' ? undefined : value;
    void navigate({
      search: (prev) => ({ ...prev, customerGroupId, page: 1 }),
    });
  };

  const handleStatusChange = (value: string) => {
    const status = value === 'all' ? undefined : (value as CustomerStatus);
    void navigate({ search: (prev) => ({ ...prev, status, page: 1 }) });
  };

  const resetFilters = () => {
    handleSearch.cancel();
    setQ('');
    void navigate({
      search: (prev) => {
        const {
          q: _q,
          status: _status,
          customerGroupId: _customerGroupId,
          ...rest
        } = prev;
        return { ...rest, page: 1 };
      },
    });
  };

  return (
    <div className="flex flex-col gap-4 bg-card px-4 py-4 lg:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
        <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(14rem,1.8fr)_minmax(9rem,1fr)_minmax(9rem,1fr)]">
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <Label
              htmlFor="customers-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="customers-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Tìm kiếm theo mã KH, tên, MST, SĐT, email..."
                value={q}
                onChange={(event) => {
                  setQ(event.target.value);
                  handleSearch(event.target.value);
                }}
              />
              <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium text-muted-foreground">
              Nhóm khách hàng
            </Label>
            <Select
              items={[
                { value: 'all', label: 'Tất cả' },
                ...(customerGroupOptionsQuery.data ?? []).map((option) => ({
                  value: option.id,
                  label: option.name,
                })),
              ]}
              value={search.customerGroupId ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleGroupChange(value)
              }
            >
              <SelectTrigger className="w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {customerGroupOptionsQuery.isPending ? (
                  <SelectItem value="loading" disabled>
                    Đang tải...
                  </SelectItem>
                ) : (
                  customerGroupOptionsQuery.data?.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      {option.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="customers-status"
              className="text-xs font-medium text-muted-foreground"
            >
              Trạng thái
            </Label>
            <Select
              items={[{ value: 'all', label: 'Tất cả' }, ...statusOptions]}
              value={search.status ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleStatusChange(value)
              }
            >
              <SelectTrigger id="customers-status" className="w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
          <RoutePermissionGate route="/manage/customers/create">
            <LinkButton to="/manage/customers/create" className="text-xs">
              <Plus className="size-4" />
              Tạo khách hàng
            </LinkButton>
          </RoutePermissionGate>
        </div>
      </div>
    </div>
  );
}
