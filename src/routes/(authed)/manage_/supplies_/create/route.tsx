import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

// Layout route for /manage/supplies/create — renders the real header
// immediately (no loader of its own, so it never enters a pending state) and
// an Outlet for the form's own route, which owns the data loading and its
// pendingComponent — see production-jobs' route.tsx for the pilot this
// mirrors.
export const Route = createFileRoute('/(authed)/manage_/supplies_/create')({
  component: CreateSupplyLayout,
});

function CreateSupplyLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Tạo vật tư"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Sản xuất' },
          { label: 'Vật tư', href: '/manage/supplies' },
          { label: 'Tạo vật tư' },
        ]}
      />

      <Outlet />
    </main>
  );
}
