import { PageBody } from '@/components/shared/layouts/PageBody';
import { PageShell } from '@/components/shared/layouts/PageShell';
import { CreateInventoryRequisitionForm } from '@/features/inventory-requisitions/components/sections/CreateInventoryRequisitionForm';

export function InventoryRequisitionCreatePage() {
  return (
    <PageShell
      title="Tạo phiếu lãnh vật tư"
      breadcrumbs={[
        { label: 'Quản lý sản xuất' },
        { label: 'Lãnh vật tư', href: '/manage/inventory-requisitions' },
        { label: 'Tạo phiếu' },
      ]}
    >
      <PageBody>
        <CreateInventoryRequisitionForm />
      </PageBody>
    </PageShell>
  );
}
