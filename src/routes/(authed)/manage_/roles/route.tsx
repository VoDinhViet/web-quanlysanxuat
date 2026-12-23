import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/roles')({
  component: RolesLayout,
});

function RolesLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Danh sách vai trò"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Hệ thống' },
          { label: 'Danh sách vai trò' },
        ]}
      />

      <Outlet />
    </main>
  );
}
