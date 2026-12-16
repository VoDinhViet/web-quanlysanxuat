import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

// Layout route for /manage/outsourcing-receipts — renders the real header
// immediately (no loader of its own, so it never enters a pending state) and
// an Outlet for the list's own route, which owns the data loading and its
// pendingComponent — see production-jobs' route.tsx for the pilot this
// mirrors.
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
