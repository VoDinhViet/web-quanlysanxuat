import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/orders')({
  component: OrdersLayout,
});

function OrdersLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Đơn hàng (Sales Order)"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Bán hàng' },
          { label: 'Danh sách đơn hàng' },
        ]}
      />

      <Outlet />
    </main>
  );
}
