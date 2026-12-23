import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/purchase-quotations')({
  component: PurchaseQuotationsLayout,
});

function PurchaseQuotationsLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Báo giá NCC"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý mua hàng' },
          { label: 'Báo giá NCC' },
        ]}
      />

      <Outlet />
    </main>
  );
}
