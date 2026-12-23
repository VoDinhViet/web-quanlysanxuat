import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/production-execution')({
  component: ProductionExecutionLayout,
});

function ProductionExecutionLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Thực hiện sản xuất"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Sản xuất' },
          { label: 'Thực hiện sản xuất' },
        ]}
      />

      <Outlet />
    </main>
  );
}
