import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/supplies_/create')({
  component: CreateSupplyLayout,
});

function CreateSupplyLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Tạo vật tư"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Sản xuất' },
          { label: 'Vật tư', href: '/manage/supplies' },
          { label: 'Tạo vật tư' },
        ]}
      />

      <Outlet />
    </main>
  );
}
