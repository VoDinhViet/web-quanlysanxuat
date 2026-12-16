import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Field, FieldError } from '@/components/ui/field';
import { currentPermissionsQueryOptions } from '@/features/auth/api';
import { updateRole } from '@/features/roles/api/server-functions/update-role.api';
import { RolePermissionMatrix } from '@/features/roles/components/composites/RolePermissionMatrix';
import type { UpdateRoleSchema } from '@/features/roles/schemas/update-role.schema';
import {
  getUpdateRoleDefaultValues,
  updateRoleSchema,
} from '@/features/roles/schemas/update-role.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { Role } from '@/lib/types/role.type';

type UpdateRoleFormProps = {
  role: Role;
};

export function UpdateRoleForm({ role }: UpdateRoleFormProps) {
  const navigate = useNavigate({ from: '/manage/roles/$roleId/update' });
  const queryClient = useQueryClient();
  const updateRoleFn = useServerFn(updateRole);

  const readOnlyReason = role.isSystem
    ? 'Đây là vai trò mặc định của hệ thống. Bạn có thể xem quyền hạn nhưng không thể lưu thay đổi.'
    : undefined;

  const { mutateAsync: update, isPending } = useMutation({
    mutationFn: (value: UpdateRoleSchema) => updateRoleFn({ data: value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['roles'] });
      await queryClient.invalidateQueries({
        queryKey: currentPermissionsQueryOptions.queryKey,
      });
      await navigate({ to: '/manage/roles' });
    },
    onError: (error) => toast.error(error.message),
  });

  const isLocked = isPending || role.isSystem;

  const form = useAppForm({
    defaultValues: getUpdateRoleDefaultValues(role),
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: updateRoleSchema,
    },
    onSubmit: ({ value }) => update(value).catch(() => undefined),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        form.handleSubmit();
      }}
      noValidate
      className="space-y-6"
    >
      <div className="overflow-hidden rounded-lg bg-card shadow-card">
        <div className="px-4 py-4 sm:px-5">
          <h2 className="font-heading text-base font-medium text-foreground">
            Thông tin chung
          </h2>
          <p className="text-sm text-muted-foreground">
            Mã, tên và mô tả của vai trò
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-5 px-4 pb-5 sm:grid-cols-2 sm:px-5">
          <form.AppField name="code">
            {(field) => (
              <field.TextField
                label="Mã vai trò"
                required
                placeholder="Nhập mã vai trò"
                disabled={isLocked}
              />
            )}
          </form.AppField>

          <form.AppField name="name">
            {(field) => (
              <field.TextField
                label="Tên vai trò"
                required
                placeholder="Nhập tên vai trò"
                disabled={isLocked}
              />
            )}
          </form.AppField>

          <form.AppField name="description">
            {(field) => (
              <field.TextareaField
                label="Mô tả"
                placeholder="Nhập mô tả (nếu có)"
                disabled={isLocked}
                className="sm:col-span-2"
              />
            )}
          </form.AppField>
        </div>

        <form.Field name="permissions">
          {(field) => (
            <Field
              data-invalid={field.state.meta.errors.length > 0}
              className="not-first:border-t not-first:border-border"
            >
              <RolePermissionMatrix
                value={field.state.value}
                onChange={field.handleChange}
                disabled={isPending}
                readOnlyReason={readOnlyReason}
              />
              <FieldError errors={field.state.meta.errors} />
            </Field>
          )}
        </form.Field>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-4 py-4 sm:px-5">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => void navigate({ to: '/manage/roles' })}
          >
            Thoát
          </Button>
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                disabled={!canSubmit || isSubmitting || isLocked}
              >
                {isSubmitting || isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Đang lưu
                  </>
                ) : (
                  <>
                    <Save />
                    Lưu thay đổi
                  </>
                )}
              </Button>
            )}
          </form.Subscribe>
        </div>
      </div>
    </form>
  );
}
