import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/users_/create')({
  component: CreateUserLayout,
});

function CreateUserLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Thêm nhân sự"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Nhân sự', href: '/manage/users' },
          { label: 'Danh sách nhân sự', href: '/manage/users' },
          { label: 'Thêm nhân sự' },
        ]}
      />

      <Outlet />
    </main>
  );
}
