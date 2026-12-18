import { useNavigate, useSearch } from '@tanstack/react-router';
import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { CreateInventoryReceiptLaneTabs } from '@/features/inventory-receipts/components/layouts/CreateInventoryReceiptLaneTabs';
import { CreateInventoryReceiptOtherForm } from '@/features/inventory-receipts/components/sections/CreateInventoryReceiptOtherForm';
import { CreateInventoryReceiptPurchaseForm } from '@/features/inventory-receipts/components/sections/CreateInventoryReceiptPurchaseForm';
import { CreateInventoryReceiptReturnForm } from '@/features/inventory-receipts/components/sections/CreateInventoryReceiptReturnForm';
import { createInventoryReceiptLaneSchema } from '@/features/inventory-receipts/schemas/create-inventory-receipt-lane-search.schema';

// One route for the three receipt lanes, switched by `?lane=`. The lane switch and the active
// lane's wizard share one card, like ProductDetailPage.tsx.
export function CreateInventoryReceiptPage() {
  const { lane } = useSearch({
    from: '/(authed)/manage_/inventory-receipts_/create-receipt',
  });
  const navigate = useNavigate({
    from: '/manage/inventory-receipts/create-receipt',
  });

  // safeParse narrows the tab value back to a lane without a cast, cùng khuôn ProductDetailPage.tsx.
  const handleLaneChange = (value: unknown) => {
    const nextLane = createInventoryReceiptLaneSchema.safeParse(value);

    if (nextLane.success) {
      void navigate({ search: { lane: nextLane.data } });
    }
  };

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Tạo phiếu nhập kho"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý kho' },
          { label: 'Nhập kho vật tư', href: '/manage/inventory-receipts' },
          { label: 'Tạo phiếu nhập kho' },
        ]}
      />

      <div className="w-full p-4 sm:p-5 lg:p-6">
        <section className="overflow-hidden rounded-lg bg-card shadow-card">
          <Tabs value={lane} onValueChange={handleLaneChange} className="gap-0">
            <CreateInventoryReceiptLaneTabs />

            <TabsContent value="po" className="m-0 outline-none">
              <CreateInventoryReceiptPurchaseForm />
            </TabsContent>

            <TabsContent value="return" className="m-0 outline-none">
              <CreateInventoryReceiptReturnForm />
            </TabsContent>

            <TabsContent value="other" className="m-0 outline-none">
              <CreateInventoryReceiptOtherForm />
            </TabsContent>
          </Tabs>
        </section>
      </div>
    </main>
  );
}
