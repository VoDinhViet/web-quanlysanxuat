import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/production-jobs')({
  component: ProductionJobsLayout,
});

function ProductionJobsLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Quản lý sản xuất"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý sản xuất' },
          { label: 'Danh sách Job' },
        ]}
      />

      <Outlet />
    </main>
  );
}
