import { Gallery } from '@solar-icons/react';
import { createColumnHelper } from '@tanstack/react-table';
import { Image } from '@unpic/react';
import { Edit3, Eye, Trash2 } from 'lucide-react';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { Badge } from '@/components/ui/badge';
import { Button, LinkButton } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { DeleteSupplierDialog } from '@/features/suppliers/components/composites/DeleteSupplierDialog';
import { resolveThumbnailUrl } from '@/lib/file-url';
import type { appTableFeatures } from '@/lib/table-features';
import type { Supplier } from '@/lib/types/supplier.type';
import {
  SupplierStatus,
  supplierStatusLabels,
} from '@/lib/types/supplier.type';

const statusStyles: Record<SupplierStatus, string> = {
  [SupplierStatus.ACTIVE]: 'bg-success/15 text-success',
  [SupplierStatus.PAUSED]: 'bg-warning/15 text-warning',
  [SupplierStatus.STOPPED]: 'bg-destructive/15 text-destructive',
};

const supplierColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  Supplier
>();

export const supplierColumns = supplierColumnHelper.columns([
  supplierColumnHelper.display({
    id: 'index',
    header: '#',
    cell: ({ row }) => row.index + 1,
    meta: { headerClassName: 'w-12 text-center', cellClassName: 'text-center' },
  }),
  supplierColumnHelper.accessor('code', {
    header: 'Mã NCC',
    meta: { headerClassName: 'min-w-24' },
  }),
  supplierColumnHelper.display({
    id: 'logo',
    header: '',
    meta: { headerClassName: 'w-16', cellClassName: 'pl-4 pr-1' },
    cell: ({ row }) => {
      const supplier = row.original;

      return (
        <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40">
          {supplier.logo ? (
            <Image
              src={resolveThumbnailUrl(supplier.logo)}
              alt={supplier.name}
              layout="fullWidth"
              objectFit="cover"
              className="size-full"
            />
          ) : (
            <Gallery className="size-4 text-muted-foreground/50" />
          )}
        </div>
      );
    },
  }),
  supplierColumnHelper.accessor('name', {
    header: 'Tên nhà cung cấp',
    meta: { headerClassName: 'min-w-52', cellClassName: 'font-normal pl-0' },
    cell: ({ row }) => {
      const supplier = row.original;

      return (
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-foreground">
            {supplier.name}
          </p>
          {supplier.note ? (
            <p className="truncate text-xs text-muted-foreground">
              {supplier.note}
            </p>
          ) : null}
        </div>
      );
    },
  }),
  supplierColumnHelper.accessor((supplier) => supplier.group?.name ?? '—', {
    id: 'group',
    header: 'Nhóm NCC',
    meta: { headerClassName: 'min-w-32' },
  }),
  supplierColumnHelper.accessor((supplier) => supplier.taxCode ?? '—', {
    id: 'taxCode',
    header: 'Mã số thuế',
    meta: { headerClassName: 'min-w-28' },
  }),
  supplierColumnHelper.accessor(
    (supplier) => {
      const primary = supplier.representatives.find((rep) => rep.isPrimary);

      return (primary ?? supplier.representatives.at(0))?.name;
    },
    {
      id: 'representative',
      header: 'Đại diện / Người liên hệ',
      meta: { headerClassName: 'min-w-44' },
      cell: ({ row, getValue }) => {
        const supplier = row.original;

        return (
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              {getValue() ?? '—'}
            </p>
            {supplier.email ? (
              <p className="truncate text-xs text-muted-foreground">
                {supplier.email}
              </p>
            ) : null}
          </div>
        );
      },
    },
  ),
  supplierColumnHelper.accessor((supplier) => supplier.phoneNumber ?? '—', {
    id: 'phoneNumber',
    header: 'Điện thoại',
    meta: { headerClassName: 'min-w-28' },
  }),
  supplierColumnHelper.accessor('status', {
    header: 'Trạng thái',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => {
      const status = getValue();

      return (
        <Badge variant="outline" className={statusStyles[status]}>
          {supplierStatusLabels[status]}
        </Badge>
      );
    },
  }),
  supplierColumnHelper.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-32 text-center',
      cellClassName: 'font-normal',
    },
    cell: ({ row }) => {
      const supplier = row.original;

      return (
        <div className="flex items-center justify-center gap-1.5">
          <RoutePermissionGate route="/manage/suppliers/$supplierId">
            <Tooltip>
              <TooltipTrigger
                render={
                  <LinkButton
                    to="/manage/suppliers/$supplierId"
                    params={{ supplierId: supplier.id }}
                    variant="outline"
                    size="icon-sm"
                    aria-label="Xem chi tiết"
                    className="text-muted-foreground hover:border-border hover:text-primary"
                  >
                    <Eye className="size-3.5" />
                  </LinkButton>
                }
              />
              <TooltipContent>Xem chi tiết</TooltipContent>
            </Tooltip>
          </RoutePermissionGate>
          <RoutePermissionGate route="/manage/suppliers/$supplierId/update">
            <Tooltip>
              <TooltipTrigger
                render={
                  <LinkButton
                    to="/manage/suppliers/$supplierId/update"
                    params={{ supplierId: supplier.id }}
                    variant="outline"
                    size="icon-sm"
                    aria-label="Chỉnh sửa"
                    className="text-muted-foreground hover:border-border hover:text-primary"
                  >
                    <Edit3 className="size-3.5" />
                  </LinkButton>
                }
              />
              <TooltipContent>Chỉnh sửa</TooltipContent>
            </Tooltip>
          </RoutePermissionGate>
          <PermissionGate permission="suppliers:delete">
            <Tooltip>
              <DeleteSupplierDialog
                supplier={supplier}
                trigger={
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label="Xóa"
                        className="text-muted-foreground hover:border-destructive/30 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    }
                  />
                }
              />
              <TooltipContent>Xóa</TooltipContent>
            </Tooltip>
          </PermissionGate>
        </div>
      );
    },
  }),
]);
