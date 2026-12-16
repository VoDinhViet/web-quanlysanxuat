import { useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { supplyQueryOptions } from '@/features/supplies/api/options';
import { UpdateSupplyForm } from '@/features/supplies/components/sections/UpdateSupplyForm';

export function UpdateSupplyPage() {
  const { supplyId } = useParams({
    from: '/(authed)/manage_/supplies_/$supplyId/update',
  });

  const { data: supply } = useSuspenseQuery(supplyQueryOptions(supplyId));

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Chỉnh sửa vật tư"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Sản xuất' },
          { label: 'Vật tư', href: '/manage/supplies' },
          { label: 'Chỉnh sửa vật tư' },
        ]}
      />

      <div className="w-full p-4 sm:p-5 lg:p-6">
        <UpdateSupplyForm supply={supply} />
      </div>
    </main>
  );
}
