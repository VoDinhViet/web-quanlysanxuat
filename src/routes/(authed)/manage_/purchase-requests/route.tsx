import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/purchase-requests')({
  component: PurchaseRequestsLayout,
});

function PurchaseRequestsLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Quản lý mua hàng"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý mua hàng' },
          { label: 'Đề xuất mua hàng' },
        ]}
      />

      <Outlet />
    </main>
  );
}
