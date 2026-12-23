import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Download, RotateCw, Search } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';
import { BusinessPartnerCombobox } from '@/components/shared/composites/BusinessPartnerCombobox';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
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
import { itemCategoryOptionsQueryOptions } from '@/features/item-categories/api';
import { exportSupplies } from '@/features/supplies/api/server-functions/export-supplies.api';
import { CreateSupplyMenu } from '@/features/supplies/components/composites/CreateSupplyMenu';
import { downloadBase64File, XLSX_MIME_TYPE } from '@/lib/download-file';
import { EXPORT_ROW_LIMIT } from '@/lib/export';
import type { ItemStatus } from '@/lib/types/item.type';
import { itemStatusLabels } from '@/lib/types/item.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusOptions = buildOptionsFromLabels(itemStatusLabels);

type SuppliesTableFilterProps = {
  totalRecords: number;
};

export function SuppliesTableFilter({
  totalRecords,
}: SuppliesTableFilterProps) {
  const search = useSearch({ from: '/(authed)/manage_/supplies/' });
  const navigate = useNavigate({ from: '/manage/supplies/' });

  const [q, setQ] = useState(search.q ?? '');

  const { data: itemCategories } = useSuspenseQuery(
    itemCategoryOptionsQueryOptions(),
  );
  const itemCategoryFilterOptions = [
    { value: 'all', label: 'Tất cả' },
    ...itemCategories.map((category) => ({
      value: category.id,
      label: category.name,
    })),
  ];

  const exportSuppliesFn = useServerFn(exportSupplies);
  const { mutateAsync: exportExcel, isPending: isExporting } = useMutation({
    mutationFn: () => exportSuppliesFn({ data: search }),
  });

  const handleExport = () => {
    toast.promise(
      exportExcel().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, XLSX_MIME_TYPE);
      }),
      {
        loading: 'Đang xuất file Excel vật tư tiêu hao...',
        success: 'Đã xuất file Excel vật tư tiêu hao',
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

  const handlePartnerChange = (value: string | undefined) => {
    void navigate({
      search: (prev) => ({ ...prev, partnerId: value, page: 1 }),
    });
  };

  const handleItemCategoryChange = (value: string) => {
    const itemCategoryId = value === 'all' ? undefined : value;
    void navigate({
      search: (prev) => ({ ...prev, itemCategoryId, page: 1 }),
    });
  };

  const handleStatusChange = (value: string) => {
    const status = value === 'all' ? undefined : (value as ItemStatus);
    void navigate({ search: (prev) => ({ ...prev, status, page: 1 }) });
  };

  const resetFilters = () => {
    handleSearch.cancel();
    setQ('');
    void navigate({
      search: (prev) => {
        const {
          q: _q,
          partnerId: _partnerId,
          itemCategoryId: _itemCategoryId,
          status: _status,
          order: _order,
          ...rest
        } = prev;
        return { ...rest, page: 1 };
      },
    });
  };

  return (
    <div className="flex flex-col gap-4 bg-card px-4 py-4 lg:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
        <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(15rem,1.6fr)_minmax(14rem,1.4fr)_minmax(10rem,1fr)_minmax(9rem,1fr)]">
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <Label
              htmlFor="supplies-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="supplies-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Tìm kiếm theo mã, tên vật tư..."
                value={q}
                onChange={(event) => {
                  setQ(event.target.value);
                  handleSearch(event.target.value);
                }}
              />
              <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <PermissionGate permission="business-partners:read">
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
          </PermissionGate>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="supplies-item-category"
              className="text-xs font-medium text-muted-foreground"
            >
              Nhóm vật tư
            </Label>
            <Select
              items={itemCategoryFilterOptions}
              value={search.itemCategoryId ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleItemCategoryChange(value)
              }
            >
              <SelectTrigger
                id="supplies-item-category"
                className="w-full text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {itemCategoryFilterOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="supplies-status"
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
              <SelectTrigger id="supplies-status" className="w-full text-xs">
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
            Làm mới
          </Button>
          <RoutePermissionGate route="/manage/supplies/create">
            <CreateSupplyMenu />
          </RoutePermissionGate>
        </div>
      </div>
    </div>
  );
}
