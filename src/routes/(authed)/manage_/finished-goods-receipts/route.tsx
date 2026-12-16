import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

// Layout route for /manage/finished-goods-receipts — same split as inventory-receipts: the real
// header renders at once, the list route below owns the data loading.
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
