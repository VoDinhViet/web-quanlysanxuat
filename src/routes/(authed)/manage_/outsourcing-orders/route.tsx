import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/outsourcing-orders')({
  component: OutsourcingOrdersLayout,
});

function OutsourcingOrdersLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Gia công ngoài"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Gia công ngoài' },
          { label: 'Xuất đi gia công (OS-OUT)' },
        ]}
      />

      <Outlet />
    </main>
  );
}
