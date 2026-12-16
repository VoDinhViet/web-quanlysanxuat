import { Link } from '@tanstack/react-router';
import { createColumnHelper } from '@tanstack/react-table';
import { Edit3, Eye, MoreHorizontal, Trash2 } from 'lucide-react';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { DeleteBusinessPartnerDialog } from '@/features/business-partners/components/composites/DeleteBusinessPartnerDialog';
import type { appTableFeatures } from '@/lib/table-features';
import type { BusinessPartner } from '@/lib/types/business-partner.type';
import {
  PartnerStatus,
  partnerStatusLabels,
} from '@/lib/types/business-partner.type';
import { cn } from '@/lib/utils';

const statusStyles: Record<PartnerStatus, string> = {
  [PartnerStatus.ACTIVE]: 'bg-success/15 text-success',
  [PartnerStatus.PAUSED]: 'bg-warning/15 text-warning',
};

const partnerColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  BusinessPartner
>();

export const partnerColumns = partnerColumnHelper.columns([
  partnerColumnHelper.display({
    id: 'index',
    header: '#',
    cell: ({ row }) => row.index + 1,
    meta: { headerClassName: 'w-12 text-center', cellClassName: 'text-center' },
  }),
  partnerColumnHelper.accessor('code', {
    header: 'Mã khách hàng',
    meta: { headerClassName: 'min-w-28' },
  }),
  partnerColumnHelper.accessor('name', {
    header: 'Tên khách hàng',
    meta: { headerClassName: 'min-w-52' },
    cell: ({ getValue }) => (
      <p className="truncate text-xs font-medium text-foreground">
        {getValue()}
      </p>
    ),
  }),
  partnerColumnHelper.accessor(
    (partner) => {
      const primary = partner.people.find((person) => person.isPrimary);

      return (primary ?? partner.people.at(0))?.name;
    },
    {
      id: 'primaryPartnerPerson',
      header: 'Người liên hệ chính',
      meta: { headerClassName: 'min-w-40' },
      cell: ({ getValue }) => getValue() ?? '—',
    },
  ),
  partnerColumnHelper.accessor('phoneNumber', {
    header: 'Điện thoại',
    meta: { headerClassName: 'min-w-28' },
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  partnerColumnHelper.accessor('email', {
    header: 'Email',
    meta: { headerClassName: 'min-w-44' },
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  partnerColumnHelper.accessor((partner) => partner.group.name, {
    id: 'group',
    header: 'Nhóm khách hàng',
    meta: { headerClassName: 'min-w-32' },
  }),
  partnerColumnHelper.accessor('status', {
    header: 'Trạng thái',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => {
      const status = getValue();

      return (
        <Badge variant="outline" className={statusStyles[status]}>
          {partnerStatusLabels[status]}
        </Badge>
      );
    },
  }),
  partnerColumnHelper.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-32 text-center',
      cellClassName: 'font-normal',
    },
    // View/more are placeholders until a detail CRUD pass exists.
    cell: ({ row }) => {
      const partner = row.original;

      return (
        <div className="flex items-center justify-center gap-1.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Xem chi tiết"
                  className="text-muted-foreground hover:border-border hover:text-primary"
                >
                  <Eye className="size-3.5" />
                </Button>
              }
            />
            <TooltipContent>Xem chi tiết</TooltipContent>
          </Tooltip>
          <RoutePermissionGate route="/manage/business-partners/$partnerId/update">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    to="/manage/business-partners/$partnerId/update"
                    params={{ partnerId: partner.id }}
                    aria-label="Chỉnh sửa"
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'icon-sm' }),
                      'text-muted-foreground hover:border-border hover:text-primary',
                    )}
                  >
                    <Edit3 className="size-3.5" />
                  </Link>
                }
              />
              <TooltipContent>Chỉnh sửa</TooltipContent>
            </Tooltip>
          </RoutePermissionGate>
          <PermissionGate permission="business-partners:delete">
            <Tooltip>
              <DeleteBusinessPartnerDialog
                partner={partner}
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
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Thao tác khác"
                  className="text-muted-foreground hover:border-border hover:text-primary"
                >
                  <MoreHorizontal className="size-3.5" />
                </Button>
              }
            />
            <TooltipContent>Thao tác khác</TooltipContent>
          </Tooltip>
        </div>
      );
    },
  }),
]);
