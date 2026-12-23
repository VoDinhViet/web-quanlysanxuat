import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/business-partners')({
  component: BusinessPartnersLayout,
});

function BusinessPartnersLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Danh sách khách hàng"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Khách hàng' },
          { label: 'Danh sách khách hàng' },
        ]}
      />

      <Outlet />
    </main>
  );
}
