import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/payment-requests')({
  component: PaymentRequestsLayout,
});

function PaymentRequestsLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Yêu cầu thanh toán"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý mua hàng' },
          { label: 'Yêu cầu thanh toán' },
        ]}
      />

      <Outlet />
    </main>
  );
}
