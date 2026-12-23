import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

export const Route = createFileRoute('/(authed)/manage_/outsourcing-receipts')({
  component: OutsourcingReceiptsLayout,
});

function OutsourcingReceiptsLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Nhập về gia công ngoài (OS-IN)"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Gia công ngoài' },
          { label: 'Nhập về (OS-IN)' },
        ]}
      />

      <Outlet />
    </main>
  );
}
