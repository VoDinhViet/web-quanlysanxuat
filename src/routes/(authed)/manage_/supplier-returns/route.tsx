import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/supplier-returns')({
  component: SupplierReturnsLayout,
});

function SupplierReturnsLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Trả NCC"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý mua hàng' },
          { label: 'Trả NCC' },
        ]}
      />

      <Outlet />
    </main>
  );
}
