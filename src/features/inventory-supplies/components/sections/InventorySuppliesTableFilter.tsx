import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Download, RotateCw, Search, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDebounceCallback } from 'usehooks-ts';
import { DatePicker } from '@/components/shared/composites/DatePicker';
import { FilterLabel } from '@/components/shared/primitives/FilterLabel';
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
import { exportInventorySupplies } from '@/features/inventory-supplies/api/server-functions/export-inventory-supplies.api';
import { InventoryImportDialog } from '@/features/inventory-supplies/components/composites/InventoryImportDialog';
import { itemCategoryOptionsQueryOptions } from '@/features/item-categories/api';
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';
import { downloadBase64File, XLSX_MIME_TYPE } from '@/lib/download-file';
import type { InventoryStatus } from '@/lib/types/inventory-supply.type';
import { inventoryStatusLabels } from '@/lib/types/inventory-supply.type';
import type { SelectOption } from '@/lib/utils';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusOptions: SelectOption[] = [
  { value: 'all', label: 'Tất cả' },
  ...buildOptionsFromLabels(inventoryStatusLabels),
];

export function InventorySuppliesTableFilter() {
  // useSearch keys off the file-based route id; useNavigate's `from` keys off the
  // resolved URL path — same split InventorySuppliesPage uses for its own copy.
  const search = useSearch({ from: '/(authed)/manage_/inventory-supplies/' });
  const navigate = useNavigate({ from: '/manage/inventory-supplies/' });

  // The route loader already prefetches this — resolves synchronously off cache.
  const { data: supplierOptions } = useSuspenseQuery(
    supplierOptionsQueryOptions(),
  );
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
  const [q, setQ] = useState(search.q ?? '');

  // Debounced keystrokes push many entries into history very fast; `replace`
  // keeps Back usable. Discrete filter changes below use push (the default)
  // so Back undoes them one by one.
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

  const handleSupplierChange = (value: string) => {
    const supplierId = value === 'all' ? undefined : value;
    void navigate({ search: (prev) => ({ ...prev, supplierId, page: 1 }) });
  };

  const handleItemCategoryChange = (value: string) => {
    const itemCategoryId = value === 'all' ? undefined : value;
    void navigate({
      search: (prev) => ({ ...prev, itemCategoryId, page: 1 }),
    });
  };

  const handleStatusChange = (value: string) => {
    const status = value === 'all' ? undefined : (value as InventoryStatus);
    void navigate({ search: (prev) => ({ ...prev, status, page: 1 }) });
  };

  const handleAsOfDateChange = (value: string) => {
    void navigate({
      search: (prev) => ({ ...prev, asOfDate: value || undefined, page: 1 }),
    });
  };

  const exportInventorySuppliesFn = useServerFn(exportInventorySupplies);
  const { mutateAsync: exportExcel, isPending: isExporting } = useMutation({
    mutationFn: () => exportInventorySuppliesFn({ data: search }),
  });

  const handleExport = () => {
    toast.promise(
      exportExcel().then(({ base64, filename }) => {
        downloadBase64File(base64, filename, XLSX_MIME_TYPE);
      }),
      {
        loading: 'Đang xuất file Excel tồn kho vật tư...',
        success: 'Đã xuất file Excel tồn kho vật tư',
        error: (error) => error.message || 'Xuất file thất bại',
      },
    );
  };

  const resetFilters = () => {
    handleSearch.cancel();
    setQ('');
    void navigate({
      search: (prev) => {
        const {
          q: _q,
          supplierId: _supplierId,
          itemCategoryId: _itemCategoryId,
          status: _status,
          asOfDate: _asOfDate,
          ...rest
        } = prev;
        return { ...rest, page: 1 };
      },
    });
  };

  return (
    <div className="flex flex-col gap-3 bg-card px-4 py-3.5 lg:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(12rem,1.5fr)_minmax(8rem,1fr)_minmax(8rem,1fr)_minmax(8rem,1fr)_minmax(9rem,1fr)]">
          {/* Tìm kiếm */}
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <Label
              htmlFor="inventory-supplies-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="inventory-supplies-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Mã vật tư, tên vật tư..."
                value={q}
                onChange={(event) => {
                  setQ(event.target.value);
                  handleSearch(event.target.value);
                }}
              />
              {q ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-1/2 right-1 size-7 -translate-y-1/2 text-muted-foreground/60 hover:text-foreground"
                  onClick={() => {
                    setQ('');
                    handleSearch.cancel();
                    void navigate({
                      search: (prev) => ({
                        ...prev,
                        q: undefined,
                        page: 1,
                      }),
                      replace: true,
                    });
                  }}
                >
                  <X className="size-3.5" />
                </Button>
              ) : (
                <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
              )}
            </div>
          </div>

          {/* Nhà cung cấp */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="inventory-supplier"
              className="text-xs font-medium text-muted-foreground"
            >
              Nhà cung cấp
            </Label>
            <Select
              items={[
                { value: 'all', label: 'Tất cả' },
                ...supplierOptions.map((option) => ({
                  value: option.id,
                  label: option.name,
                })),
              ]}
              value={search.supplierId ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleSupplierChange(value)
              }
            >
              <SelectTrigger id="inventory-supplier" className="w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {supplierOptions.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Nhóm vật tư */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="inventory-item-category"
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
                id="inventory-item-category"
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

          {/* Trạng thái */}
          <div className="flex flex-col gap-1.5">
            <FilterLabel
              htmlFor="inventory-status"
              label="Trạng thái"
              tooltip={
                <>
                  <p>Bình thường: Tồn khả dụng ≥ Min</p>
                  <p>Cảnh báo: 0 ≤ Tồn khả dụng &lt; Min</p>
                  <p>Thiếu: Tồn khả dụng &lt; 0</p>
                </>
              }
            />
            <Select
              items={statusOptions}
              value={search.status ?? 'all'}
              onValueChange={(value) =>
                value !== null && handleStatusChange(value)
              }
            >
              <SelectTrigger id="inventory-status" className="w-full text-xs">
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

          {/* Xem tồn tại ngày */}
          <div className="space-y-1.5">
            <FilterLabel
              label="Xem tồn tại ngày"
              tooltip="Tồn kho tại thời điểm 23:59 ngày đã chọn — để trống là xem tồn hiện tại"
            />
            <DatePicker
              value={search.asOfDate ?? ''}
              onChange={handleAsOfDateChange}
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="gap-1.5 text-xs"
            disabled={isExporting}
            onClick={handleExport}
          >
            <Download className="size-3.5" />
            {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
          </Button>
          <Button
            id="inventory-reset-filters"
            type="button"
            variant="outline"
            className="gap-1.5 text-xs"
            onClick={resetFilters}
          >
            <RotateCw className="size-3.5" />
            Xóa bộ lọc
          </Button>
          <PermissionGate permission="inventory:import">
            <span aria-hidden className="h-6 w-px bg-border" />
            <InventoryImportDialog />
          </PermissionGate>
        </div>
      </div>
    </div>
  );
}
