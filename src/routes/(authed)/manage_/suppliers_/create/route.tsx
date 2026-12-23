import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/suppliers_/create')({
  component: CreateSupplierLayout,
});

function CreateSupplierLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Thêm nhà cung cấp"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Mua hàng' },
          { label: 'Nhà cung cấp', href: '/manage/suppliers' },
          { label: 'Thêm nhà cung cấp' },
        ]}
      />

      <Outlet />
    </main>
  );
}
