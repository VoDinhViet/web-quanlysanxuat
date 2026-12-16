import { useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { roleQueryOptions } from '@/features/roles/api/options';
import { UpdateRoleForm } from '@/features/roles/components/sections/UpdateRoleForm';

export function UpdateRolePage() {
  const { roleId } = useParams({
    from: '/(authed)/manage_/roles_/$roleId/update',
  });

  const { data: role } = useSuspenseQuery(roleQueryOptions(roleId));

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Chỉnh sửa vai trò"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Hệ thống' },
          { label: 'Vai trò', href: '/manage/roles' },
          { label: 'Chỉnh sửa vai trò' },
        ]}
      />

      <div className="w-full p-4 sm:p-5 lg:p-6">
        <UpdateRoleForm role={role} />
      </div>
    </main>
  );
}
