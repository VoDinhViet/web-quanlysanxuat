import { createColumnHelper } from '@tanstack/react-table';
import { Checkbox } from '@/components/ui/checkbox';
import type { appTableFeatures } from '@/lib/table-features';
import type { UserRef } from '@/lib/types/user.type';

const assignableColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  UserRef
>();

type AssignableColumnsOptions = {
  selectedIds: ReadonlySet<string>;
  assignableUsers: UserRef[];
  onToggle: (userId: string) => void;
  onToggleAll: (checked: boolean) => void;
};

export const buildAssignableUserColumns = ({
  selectedIds,
  assignableUsers,
  onToggle,
  onToggleAll,
}: AssignableColumnsOptions) => {
  const selectedUsers = assignableUsers.filter((user) =>
    selectedIds.has(user.id),
  );
  const isAllSelected =
    assignableUsers.length > 0 &&
    selectedUsers.length === assignableUsers.length;
  const isSomeSelected = selectedUsers.length > 0 && !isAllSelected;

  return assignableColumnHelper.columns([
    assignableColumnHelper.display({
      id: 'select',
      header: () => (
        <Checkbox
          aria-label="Chọn tất cả nhân sự đang hiện"
          checked={isAllSelected}
          indeterminate={isSomeSelected}
          onCheckedChange={(checked) => onToggleAll(checked)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label={`Chọn ${row.original.fullName}`}
          checked={selectedIds.has(row.original.id)}
          onCheckedChange={() => onToggle(row.original.id)}
        />
      ),
      meta: {
        headerClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
        cellClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
      },
    }),
    assignableColumnHelper.accessor('code', {
      header: 'Mã nhân viên',
      meta: { headerClassName: 'min-w-28' },
      cell: ({ getValue }) => (
        <span className="font-mono text-xs font-medium text-primary">
          {getValue()}
        </span>
      ),
    }),
    assignableColumnHelper.accessor('fullName', {
      header: 'Họ và tên',
      meta: {
        headerClassName: 'min-w-44',
        cellClassName: 'text-xs font-medium',
      },
    }),
  ]);
};
