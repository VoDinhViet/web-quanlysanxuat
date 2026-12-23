import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/inventory-products')({
  component: InventoryProductsLayout,
});

function InventoryProductsLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Danh sách tồn kho thành phẩm"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý kho' },
          { label: 'Tồn kho thành phẩm' },
        ]}
      />

      <Outlet />
    </main>
  );
}
