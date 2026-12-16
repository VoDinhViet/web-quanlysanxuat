import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { CreateFinishedGoodsReceiptForm } from '@/features/inventory-receipts/components/sections/CreateFinishedGoodsReceiptForm';

export function CreateFinishedGoodsReceiptPage() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Tạo phiếu nhập kho thành phẩm"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý kho' },
          {
            label: 'Nhập kho thành phẩm',
            href: '/manage/finished-goods-receipts',
          },
          { label: 'Tạo phiếu nhập kho thành phẩm' },
        ]}
      />

      <div className="w-full p-4 sm:p-5 lg:p-6">
        <CreateFinishedGoodsReceiptForm />
      </div>
    </main>
  );
}
