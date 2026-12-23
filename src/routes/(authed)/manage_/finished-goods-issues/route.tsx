import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/finished-goods-issues')(
  {
    component: FinishedGoodsIssuesLayout,
  },
);

function FinishedGoodsIssuesLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Xuất kho thành phẩm"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý kho' },
          { label: 'Xuất kho thành phẩm' },
        ]}
      />

      <Outlet />
    </main>
  );
}
