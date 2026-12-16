import { useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { businessPartnerQueryOptions } from '@/features/business-partners/api/options';
import { UpdateBusinessPartnerForm } from '@/features/business-partners/components/sections/UpdateBusinessPartnerForm';

export function UpdateBusinessPartnerPage() {
  const { partnerId } = useParams({
    from: '/(authed)/manage_/business-partners_/$partnerId/update',
  });

  const { data: partner } = useSuspenseQuery(
    businessPartnerQueryOptions(partnerId),
  );

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Chỉnh sửa khách hàng"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Khách hàng', href: '/manage/business-partners' },
          { label: 'Chỉnh sửa khách hàng' },
        ]}
      />

      <div className="w-full p-4 sm:p-5 lg:p-6">
        <UpdateBusinessPartnerForm partner={partner} />
      </div>
    </main>
  );
}
