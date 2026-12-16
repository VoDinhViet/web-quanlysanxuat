import { createColumnHelper } from '@tanstack/react-table';
import { Edit3, Trash2 } from 'lucide-react';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { Badge } from '@/components/ui/badge';
import { Button, LinkButton } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { DeleteRoleDialog } from '@/features/roles/components/composites/DeleteRoleDialog';
import type { appTableFeatures } from '@/lib/table-features';
import type { Role } from '@/lib/types/role.type';

const roleColumnHelper = createColumnHelper<typeof appTableFeatures, Role>();

export const roleColumns = roleColumnHelper.columns([
  roleColumnHelper.display({
    id: 'index',
    header: '#',
    cell: ({ row }) => row.index + 1,
    meta: { headerClassName: 'w-12 text-center', cellClassName: 'text-center' },
  }),
  roleColumnHelper.accessor('code', {
    header: 'Mã vai trò',
    meta: { headerClassName: 'min-w-28' },
    cell: ({ getValue }) => (
      <span className="font-mono text-xs font-medium text-primary">
        {getValue()}
      </span>
    ),
  }),
  roleColumnHelper.accessor('name', {
    header: 'Tên vai trò',
    meta: { headerClassName: 'min-w-40' },
    cell: ({ getValue }) => (
      <p className="truncate text-xs font-medium text-foreground">
        {getValue()}
      </p>
    ),
  }),
  roleColumnHelper.accessor('description', {
    header: 'Mô tả',
    meta: { headerClassName: 'min-w-52' },
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  roleColumnHelper.accessor((row) => row.permissions.length, {
    id: 'permissionsCount',
    header: 'Số quyền',
    meta: {
      headerClassName: 'min-w-24 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => <Badge variant="outline">{getValue()} quyền</Badge>,
  }),
  roleColumnHelper.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-24 text-center',
      cellClassName: 'font-normal',
    },
    cell: ({ row }) => {
      const role = row.original;

      return (
        <div className="flex items-center justify-center gap-1.5">
          <RoutePermissionGate route="/manage/roles/$roleId/update">
            <Tooltip>
              <TooltipTrigger
                render={
                  <LinkButton
                    to="/manage/roles/$roleId/update"
                    params={{ roleId: role.id }}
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
          <PermissionGate permission="roles:delete">
            <Tooltip>
              <DeleteRoleDialog
                role={role}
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
