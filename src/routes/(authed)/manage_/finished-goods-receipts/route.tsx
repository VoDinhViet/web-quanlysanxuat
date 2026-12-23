import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute(
  '/(authed)/manage_/finished-goods-receipts',
)({
  component: FinishedGoodsReceiptsLayout,
});

function FinishedGoodsReceiptsLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Nhập kho thành phẩm"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý kho' },
          { label: 'Nhập kho thành phẩm' },
        ]}
      />

      <Outlet />
    </main>
  );
}
