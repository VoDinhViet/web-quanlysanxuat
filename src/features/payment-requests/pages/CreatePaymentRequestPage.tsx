import { PageShell } from '@/components/shared/layouts/PageShell';
import { Surface } from '@/components/shared/layouts/Surface';
import { CreatePaymentRequestForm } from '@/features/payment-requests/components/sections/CreatePaymentRequestForm';

export function CreatePaymentRequestPage() {
  return (
    <PageShell
      title="Tạo yêu cầu thanh toán"
      breadcrumbs={[
        { label: 'Quản lý mua hàng' },
        { label: 'Yêu cầu thanh toán', href: '/manage/payment-requests' },
        { label: 'Tạo mới' },
      ]}
    >
      <div className="w-full p-4 sm:p-5 lg:p-6">
        <Surface>
          <CreatePaymentRequestForm />
        </Surface>
      </div>
    </PageShell>
  );
}
