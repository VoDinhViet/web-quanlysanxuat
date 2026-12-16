import { useNavigate, useSearch } from '@tanstack/react-router';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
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
import { CreateDepartmentDialog } from '@/features/departments/components/composites/CreateDepartmentDialog';

const statusFilterOptions = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'ACTIVE', label: 'Đang hoạt động' },
  { value: 'INACTIVE', label: 'Ngừng hoạt động' },
];

const isActiveByStatus: Record<string, boolean | undefined> = {
  ALL: undefined,
  ACTIVE: true,
  INACTIVE: false,
};

const getStatusFilterValue = (isActive: boolean | undefined) => {
  if (isActive === true) return 'ACTIVE';
  if (isActive === false) return 'INACTIVE';
  return 'ALL';
};

export function DepartmentsTableFilter() {
  const search = useSearch({ from: '/(authed)/manage_/departments/' });
  const navigate = useNavigate({ from: '/manage/departments/' });

  const [q, setQ] = useState(search.q ?? '');

  // `replace` so every debounced keystroke doesn't bury the pre-search page under history entries.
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
    void navigate({
      search: (prev) => ({
        ...prev,
        isActive: isActiveByStatus[value],
        page: 1,
      }),
      replace: true,
    });
  };

  return (
    <div className="flex flex-col gap-3 px-4 py-4 sm:px-5 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
      <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(14rem,1.6fr)_10rem]">
        <div className="space-y-1.5">
          <Label
            htmlFor="departments-search"
            className="text-xs font-medium text-muted-foreground"
          >
            Tìm kiếm
          </Label>
          <div className="relative">
            <Input
              id="departments-search"
              className="pr-9 text-xs placeholder:text-muted-foreground/75"
              placeholder="Tìm theo mã, tên phòng ban..."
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
          <Label
            htmlFor="departments-status"
            className="text-xs font-medium text-muted-foreground"
          >
            Trạng thái
          </Label>
          <Select
            items={statusFilterOptions}
            value={getStatusFilterValue(search.isActive)}
            onValueChange={(value) =>
              value !== null && handleStatusChange(value)
            }
          >
            <SelectTrigger id="departments-status" className="w-full text-xs">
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

      <div className="flex w-full shrink-0 justify-end lg:ml-auto lg:w-auto lg:self-end">
        <PermissionGate permission="departments:create">
          <CreateDepartmentDialog
            trigger={
              <Button className="text-xs">
                <Plus className="size-4" />
                Thêm phòng ban
              </Button>
            }
          />
        </PermissionGate>
      </div>
    </div>
  );
}
