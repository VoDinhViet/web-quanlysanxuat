import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { Switch } from '@/components/ui/switch';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { updateDepartmentStatus } from '@/features/departments/api/server-functions/update-department-status.api';
import { useHasPermission } from '@/hooks/use-permissions';
import type { Department } from '@/lib/types/department.type';

type DepartmentStatusSwitchProps = {
  department: Department;
};

export function DepartmentStatusSwitch({
  department,
}: DepartmentStatusSwitchProps) {
  const queryClient = useQueryClient();
  const updateDepartmentStatusFn = useServerFn(updateDepartmentStatus);
  const canUpdate = useHasPermission('departments:update');

  const {
    mutate: updateStatus,
    isPending,
    variables: nextActive,
  } = useMutation({
    mutationFn: (isActive: boolean) =>
      updateDepartmentStatusFn({
        data: { departmentId: department.id, isActive },
      }),
    onSuccess: async (_data, isActive) => {
      await queryClient.invalidateQueries({ queryKey: ['departments'] });
      toast.success(
        isActive
          ? `Đã kích hoạt phòng ban "${department.name}"`
          : `Đã ngừng hoạt động phòng ban "${department.name}"`,
      );
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <div className="inline-flex">
            <Switch
              // While the request and the list refetch run, show the value just chosen so the
              // switch does not snap back to the stale `department.isActive`.
              checked={isPending ? nextActive : department.isActive}
              onCheckedChange={(checked) => updateStatus(checked)}
              disabled={!canUpdate || isPending}
              aria-label={`Trạng thái phòng ban ${department.name}`}
            />
          </div>
        }
      />
      {!canUpdate && (
        <TooltipContent>Bạn không có quyền sửa phòng ban</TooltipContent>
      )}
    </Tooltip>
  );
}
