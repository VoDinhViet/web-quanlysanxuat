import { AltArrowRight, Box, CheckCircle } from '@solar-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useState } from 'react';

import { WizardStepsTabs } from '@/components/shared/layouts/WizardStepsTabs';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { billableItemsQueryOptions } from '@/features/payment-requests/api/options';
import { CreatePaymentRequestItemsSection } from '@/features/payment-requests/components/sections/CreatePaymentRequestItemsSection';
import { CreatePaymentRequestReceiptsSection } from '@/features/payment-requests/components/sections/CreatePaymentRequestReceiptsSection';
import type { BillableReceipt } from '@/lib/types/payment-request.type';

// Two steps: tick the receipts of one supplier, then the goods and quantities to pay now.
export function CreatePaymentRequestForm() {
  const search = useSearch({
    from: '/(authed)/manage_/payment-requests_/create',
  });
  const navigate = useNavigate();
  const [supplierId, setSupplierId] = useState(search.supplierId);
  const [receiptIds, setReceiptIds] = useState(search.receiptIds ?? []);
  const canGoToItems = supplierId !== undefined && receiptIds.length > 0;
  const billableItems = useQuery({
    ...billableItemsQueryOptions(supplierId ?? ''),
    enabled: canGoToItems,
  });
  const [step, setStep] = useState(canGoToItems ? 'items' : 'receipts');

  const handleToggle = (receipt: BillableReceipt, checked: boolean) => {
    const nextReceiptIds = receiptIds.filter(
      (receiptId) => receiptId !== receipt.id,
    );
    if (checked) nextReceiptIds.push(receipt.id);
    setReceiptIds(nextReceiptIds);
    setSupplierId(nextReceiptIds.length > 0 ? receipt.supplier.id : undefined);
  };

  return (
    <Tabs value={step} onValueChange={setStep} className="gap-0">
      <WizardStepsTabs
        steps={[
          { value: 'receipts', label: '1. Chọn phiếu nhập', icon: Box },
          {
            value: 'items',
            label: '2. Vật tư & số lượng',
            icon: CheckCircle,
            disabled: !canGoToItems,
          },
        ]}
      />

      <TabsContent value="receipts" keepMounted className="m-0 outline-none">
        <CreatePaymentRequestReceiptsSection
          lockedSupplierId={receiptIds.length > 0 ? supplierId : undefined}
          selectedReceiptIds={receiptIds}
          onToggle={handleToggle}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <Button
            type="button"
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            onClick={() =>
              void navigate({
                to: '/manage/payment-requests',
                search: { page: 1, limit: 10 },
              })
            }
          >
            Thoát
          </Button>
          <Button
            type="button"
            disabled={!canGoToItems}
            onClick={() => setStep('items')}
          >
            Tiếp theo: Vật tư & số lượng
            <AltArrowRight className="size-4" />
          </Button>
        </div>
      </TabsContent>

      {/* Stays mounted so going back keeps the typed quantities; other receipts start over. */}
      <TabsContent value="items" keepMounted className="m-0 outline-none">
        {canGoToItems && billableItems.isLoading && (
          <TableQueryLoading rows={5} />
        )}
        {canGoToItems && billableItems.isLoadingError && (
          <p className="px-4 py-5 text-sm text-destructive sm:px-5">
            {billableItems.error.message}
          </p>
        )}
        {canGoToItems && billableItems.data && (
          <CreatePaymentRequestItemsSection
            key={receiptIds.join()}
            supplierId={supplierId}
            receiptIds={receiptIds}
            billableItems={billableItems.data}
            onBack={() => setStep('receipts')}
          />
        )}
      </TabsContent>
    </Tabs>
  );
}
