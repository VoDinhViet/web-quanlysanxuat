import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute(
  '/(authed)/manage_/business-partners_/create',
)({
  component: CreateBusinessPartnerLayout,
});

function CreateBusinessPartnerLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Tạo khách hàng"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Khách hàng', href: '/manage/business-partners' },
          { label: 'Tạo khách hàng' },
        ]}
      />

      <Outlet />
    </main>
  );
}
