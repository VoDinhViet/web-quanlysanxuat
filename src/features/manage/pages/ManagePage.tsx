import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { ManageAnalyticsRow } from '@/features/manage/components/layouts/ManageAnalyticsRow';
import { ManageOperationsRow } from '@/features/manage/components/layouts/ManageOperationsRow';
import { ManageProductionRow } from '@/features/manage/components/layouts/ManageProductionRow';
import { ManageAlerts } from '@/features/manage/components/sections/ManageAlerts';
import { ManageFooter } from '@/features/manage/components/sections/ManageFooter';
import { ManageStatCards } from '@/features/manage/components/sections/ManageStatCards';

export function ManagePage() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Bảng điều khiển"
        breadcrumbs={[{ label: 'Tổng quan điều hành' }]}
      />

      <PermissionGate
        permission="reports:read"
        fallback={
          <p className="p-6 text-center text-sm text-muted-foreground">
            Bạn không có quyền xem báo cáo tổng quan.
          </p>
        }
      >
        <div className="w-full space-y-5 p-4 sm:p-5 lg:p-6">
          <ManageStatCards />
          <ManageAlerts />
          <ManageProductionRow />
          <ManageOperationsRow />
          <ManageAnalyticsRow />
          <ManageFooter />
        </div>
      </PermissionGate>
    </main>
  );
}
