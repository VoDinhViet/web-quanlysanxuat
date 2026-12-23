import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageShell } from '@/components/shared/layouts/PageShell';

export const Route = createFileRoute(
  '/(authed)/manage_/inventory-requisitions',
)({
  component: InventoryRequisitionsLayout,
});

function InventoryRequisitionsLayout() {
  return (
    <PageShell
      title="Danh sách lãnh vật tư"
      breadcrumbs={[{ label: 'Quản lý sản xuất' }, { label: 'Lãnh vật tư' }]}
    >
      <Outlet />
    </PageShell>
  );
}
