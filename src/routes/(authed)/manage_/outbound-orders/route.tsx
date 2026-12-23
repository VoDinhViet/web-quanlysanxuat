import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/outbound-orders')({
  component: OutboundOrdersLayout,
});

function OutboundOrdersLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Danh sách giao hàng (DO)"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý bán hàng' },
          { label: 'Giao hàng (DO)' },
        ]}
      />

      <Outlet />
    </main>
  );
}
