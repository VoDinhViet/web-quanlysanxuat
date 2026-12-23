import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/supplies_/import')({
  component: ImportSuppliesLayout,
});

function ImportSuppliesLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Nhập vật tư từ Excel"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Sản xuất' },
          { label: 'Vật tư', href: '/manage/supplies' },
          { label: 'Nhập từ Excel' },
        ]}
      />

      <Outlet />
    </main>
  );
}
