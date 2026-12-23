import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/products_/create')({
  component: CreateProductLayout,
});

function CreateProductLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Tạo sản phẩm"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Sản phẩm', href: '/manage/products' },
          { label: 'Tạo sản phẩm' },
        ]}
      />

      <Outlet />
    </main>
  );
}
