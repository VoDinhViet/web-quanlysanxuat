import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';

// Layout route for /manage/departments: renders the real header immediately (no loader, so
// it never pends) and an Outlet for the list route, which owns the data loading.
export const Route = createFileRoute('/(authed)/manage_/departments')({
  component: DepartmentsLayout,
});

function DepartmentsLayout() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Phòng ban"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Hệ thống' },
          { label: 'Phòng ban' },
        ]}
      />

      <Outlet />
    </main>
  );
}
