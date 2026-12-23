import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/ng-report')({
  component: NgReportLayout,
});

function NgReportLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Báo cáo hàng NG"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Kiểm tra chất lượng (QC)' },
          { label: 'Báo cáo hàng NG' },
        ]}
      />

      <Outlet />
    </main>
  );
}
