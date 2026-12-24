import { Magnifier } from '@solar-icons/react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import type { RefObject } from 'react';
import { useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';

import { Pagination } from '@/components/shared/composites/Pagination';
import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { itemsQueryOptions } from '@/features/products/api/options';
import { BomImagePlaceholder } from '@/features/products/components/primitives/BomImagePlaceholder';
import { bomNodeKinds } from '@/features/products/components/primitives/bom-node-kinds';
import { suppliesQueryOptions } from '@/features/supplies/api';
import type { BomLineType } from '@/lib/types/bom-line.type';
import type { FileResource } from '@/lib/types/file.type';
import { ItemStatus } from '@/lib/types/item.type';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 10 as const;

export type BomPickerItem = {
  itemId: string;
  type: BomLineType;
  code: string;
  name: string;
  unitName: string;
  image: FileResource | null;
};

export type BomSelectedItem = BomPickerItem & {
  quantity: number | undefined;
};

type BomItemPickerProps = {
  type: BomLineType;
  productId: string;
  selectedItems: BomSelectedItem[];
  existingIds: Set<string>;
  disabled: boolean;
  searchRef: RefObject<HTMLInputElement | null>;
  onToggle: (item: BomPickerItem) => void;
  onQuantityChange: (itemId: string, quantity: number | undefined) => void;
};

export function BomItemPicker({
  type,
  productId,
  selectedItems,
  existingIds,
  disabled,
  searchRef,
  onToggle,
  onQuantityChange,
}: BomItemPickerProps) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [debouncedQ] = useDebounceValue(q, 300);
  const search = { page, limit: PAGE_SIZE, q: debouncedQ.trim() || undefined };
  const isSupply = type === 'SUPPLY';
  const { label: kindLabel } = bomNodeKinds[isSupply ? 'supply' : 'product'];

  const suppliesQuery = useQuery({
    ...suppliesQueryOptions(search),
    placeholderData: keepPreviousData,
    enabled: isSupply,
  });
  const productsQuery = useQuery({
    ...itemsQueryOptions({ ...search, status: ItemStatus.ACTIVE }),
    placeholderData: keepPreviousData,
    enabled: !isSupply,
  });
  const activeQuery = isSupply ? suppliesQuery : productsQuery;

  const supplyItems = (suppliesQuery.data?.data ?? []).map((supply) => ({
    itemId: supply.id,
    type,
    code: supply.code,
    name: supply.name,
    unitName: supply.unit.name,
    image: supply.image,
  }));
  const productItems = (productsQuery.data?.data ?? [])
    .filter((product) => product.id !== productId)
    .map((product) => ({
      itemId: product.id,
      type,
      code: `${product.code} · ${product.revision}`,
      name: product.name,
      unitName: product.unit.name,
      image: product.image,
    }));
  const pickerItems: BomPickerItem[] = isSupply ? supplyItems : productItems;
  const pagination = activeQuery.data?.pagination;
  const selectedById = new Map(
    selectedItems.map((selectedItem) => [selectedItem.itemId, selectedItem]),
  );
  const shownIds = new Set(pickerItems.map((pickerItem) => pickerItem.itemId));
  const hiddenSelectedItems = selectedItems.filter(
    (selectedItem) =>
      selectedItem.type === type && !shownIds.has(selectedItem.itemId),
  );
  const listedItems = [...hiddenSelectedItems, ...pickerItems];

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Input
            ref={searchRef}
            aria-label={`Tìm ${kindLabel.toLowerCase()}`}
            className="pr-9 text-xs placeholder:text-muted-foreground/75"
            placeholder="Tìm theo mã hoặc tên..."
            value={q}
            disabled={disabled}
            onChange={(event) => {
              setQ(event.target.value);
              setPage(1);
            }}
          />
          <Magnifier className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        {isSupply ? (
          <RoutePermissionGate route="/manage/supplies/create">
            <a
              href="/manage/supplies/create"
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({
                variant: 'outline',
                className: 'text-xs',
              })}
            >
              <Plus className="size-4" />
              Vật tư mới
            </a>
          </RoutePermissionGate>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-md border border-border/60 *:h-112 *:overflow-y-auto">
        <Table
          aria-label={`Danh sách ${kindLabel.toLowerCase()}`}
          className="[&_td]:border-r-0 [&_th]:border-r-0"
        >
          <TableHeader className="sticky -top-px z-10 bg-card">
            <TableRow className="border-border/60 hover:bg-card">
              <TableHead className="w-10">
                <span className="sr-only">Chọn</span>
              </TableHead>
              <TableHead>{kindLabel}</TableHead>
              <TableHead className="w-20">ĐVT</TableHead>
              <TableHead className="w-36 text-right">Số lượng</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listedItems.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4}>
                  <TableEmpty
                    error={activeQuery.error?.message}
                    onRetry={() => void activeQuery.refetch()}
                    colSpan={4}
                    title={
                      activeQuery.isPending
                        ? 'Đang tải...'
                        : 'Không tìm thấy kết quả'
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              listedItems.map((pickerItem) => (
                <PickerOption
                  key={pickerItem.itemId}
                  pickerItem={pickerItem}
                  selectedItem={selectedById.get(pickerItem.itemId)}
                  isExisting={existingIds.has(pickerItem.itemId)}
                  disabled={disabled}
                  onToggle={onToggle}
                  onQuantityChange={onQuantityChange}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pagination ? (
        <Pagination
          page={pagination.currentPage}
          pageSize={pagination.limit}
          total={pagination.totalRecords}
          onPageChange={setPage}
          disabled={disabled}
        />
      ) : null}
    </div>
  );
}

type PickerOptionProps = {
  pickerItem: BomPickerItem;
  selectedItem: BomSelectedItem | undefined;
  isExisting: boolean;
  disabled: boolean;
  onToggle: (item: BomPickerItem) => void;
  onQuantityChange: (itemId: string, quantity: number | undefined) => void;
};

function PickerOption({
  pickerItem,
  selectedItem,
  isExisting,
  disabled,
  onToggle,
  onQuantityChange,
}: PickerOptionProps) {
  const isSelected = selectedItem !== undefined;
  const isInvalid = isSelected && (selectedItem.quantity ?? 0) <= 0;

  return (
    <TableRow
      className={cn(
        'h-15 cursor-pointer border-border/50 hover:bg-foreground/3',
        isSelected && 'bg-foreground/6 hover:bg-foreground/6',
        isExisting && 'cursor-default hover:bg-transparent',
      )}
      onClick={(event) => {
        const control = (event.target as Element).closest(
          'button, input, [role=checkbox]',
        );
        if (control || disabled || isExisting) return;
        onToggle(pickerItem);
      }}
    >
      <TableCell>
        <Checkbox
          aria-label={`Chọn ${pickerItem.name}`}
          checked={isSelected}
          disabled={disabled || isExisting}
          onCheckedChange={() => onToggle(pickerItem)}
        />
      </TableCell>
      <TableCell className="w-full max-w-0 pl-1">
        <div
          className={cn('flex items-center gap-3', isExisting && 'opacity-50')}
        >
          <BomPickerThumbnail pickerItem={pickerItem} />
          <button
            type="button"
            aria-pressed={isSelected}
            disabled={disabled || isExisting}
            onClick={() => onToggle(pickerItem)}
            className="min-w-0 flex-1 cursor-pointer py-2 text-left disabled:cursor-not-allowed"
          >
            <span className="block truncate font-mono text-xs font-semibold text-foreground">
              {pickerItem.code}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {pickerItem.name}
            </span>
          </button>
        </div>
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">
        {pickerItem.unitName}
      </TableCell>
      <TableCell className="text-right">
        {isExisting ? (
          <Badge variant="outline" className="text-muted-foreground">
            Đã có
          </Badge>
        ) : null}
        {isSelected ? (
          <NumericCellInput
            aria-label={`Số lượng ${pickerItem.name}`}
            value={selectedItem.quantity}
            decimalScale={pickerItem.type === 'FG' ? 0 : 6}
            disabled={disabled}
            onValueChange={(quantity) =>
              onQuantityChange(pickerItem.itemId, quantity)
            }
            className="ml-auto w-24 text-right"
          />
        ) : null}
        {isInvalid ? (
          <p className="text-xs text-destructive">Phải lớn hơn 0</p>
        ) : null}
      </TableCell>
    </TableRow>
  );
}

function BomPickerThumbnail({ pickerItem }: { pickerItem: BomPickerItem }) {
  const placeholder = (
    <BomImagePlaceholder
      kind={pickerItem.type === 'SUPPLY' ? 'supply' : 'product'}
    />
  );

  return (
    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md">
      {pickerItem.image ? (
        <ZoomableImage
          image={pickerItem.image}
          alt={pickerItem.name}
          fit="contain"
          fallback={placeholder}
        />
      ) : (
        placeholder
      )}
    </span>
  );
}
