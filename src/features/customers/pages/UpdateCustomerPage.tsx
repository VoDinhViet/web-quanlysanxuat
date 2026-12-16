import { useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { customerQueryOptions } from '@/features/customers/api/options';
import { UpdateCustomerForm } from '@/features/customers/components/sections/UpdateCustomerForm';

export function UpdateCustomerPage() {
  const { customerId } = useParams({
    from: '/(authed)/manage_/customers_/$customerId/update',
  });

  const { data: customer } = useSuspenseQuery(customerQueryOptions(customerId));

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Chỉnh sửa khách hàng"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Khách hàng', href: '/manage/customers' },
          { label: 'Chỉnh sửa khách hàng' },
        ]}
      />

      <div className="w-full p-4 sm:p-5 lg:p-6">
        <UpdateCustomerForm customer={customer} />
      </div>
    </main>
  );
}
