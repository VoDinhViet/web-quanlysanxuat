import {
  AltArrowLeft,
  AltArrowRight,
  CheckCircle,
  Diskette,
} from '@solar-icons/react';
import { revalidateLogic, useField } from '@tanstack/react-form';
import type { UseQueryResult } from '@tanstack/react-query';
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { confirmInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/confirm-inventory-receipt.api';
import { createInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/create-inventory-receipt.api';
import { CreateInventoryReceiptPurchaseHelpPanel } from '@/features/inventory-receipts/components/composites/CreateInventoryReceiptPurchaseHelpPanel';
import { CreateInventoryReceiptPurchaseConfirmSection } from '@/features/inventory-receipts/components/sections/CreateInventoryReceiptPurchaseConfirmSection';
import { CreateInventoryReceiptPurchaseItemsSection } from '@/features/inventory-receipts/components/sections/CreateInventoryReceiptPurchaseItemsSection';
import { CreateInventoryReceiptPurchasePickerSection } from '@/features/inventory-receipts/components/sections/CreateInventoryReceiptPurchasePickerSection';
import { CreateInventoryReceiptPurchasePreviewSection } from '@/features/inventory-receipts/components/sections/CreateInventoryReceiptPurchasePreviewSection';
import type { InventoryReceiptPurchaseWizardStep } from '@/features/inventory-receipts/components/sections/CreateInventoryReceiptPurchaseStepsTabs';
import {
  CreateInventoryReceiptPurchaseStepsTabs,
  stepItems,
} from '@/features/inventory-receipts/components/sections/CreateInventoryReceiptPurchaseStepsTabs';
import { getReceiptDateRange } from '@/features/inventory-receipts/constants/receipt-date';
import type { CreateInventoryReceiptSchema } from '@/features/inventory-receipts/schemas/create-inventory-receipt.schema';
import type {
  CreateInventoryReceiptPurchaseFormSchema,
  InventoryReceiptPurchaseItemValue,
} from '@/features/inventory-receipts/schemas/create-inventory-receipt-purchase.schema';
import {
  createInventoryReceiptPurchaseFormDefaultValues,
  createInventoryReceiptPurchaseFormSchema,
} from '@/features/inventory-receipts/schemas/create-inventory-receipt-purchase.schema';
import { purchaseOrderQueryOptions } from '@/features/purchase-orders/api';
import { useAppForm } from '@/hooks/use-app-form';
import { restoreFormDraft, useFormDraft } from '@/hooks/use-form-draft';
import { InventoryReceiptType } from '@/lib/types/inventory-receipt.type';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';
import { getStepNav } from '@/lib/wizard-steps';

// Ghép giá trị wizard-local (UI-only field) + các PO đã fetch thành đúng payload
// CreateInventoryReceiptSchema mà createInventoryReceipt server function cần — không có ô nhập
// tay nào cho supplierId/unitPrice trong 3 bước, tất cả tự suy ra từ các PO.
function buildCreateInventoryReceiptPayload(
  value: CreateInventoryReceiptPurchaseFormSchema,
  purchaseOrders: PurchaseOrderDetail[],
  supplierId: string,
): CreateInventoryReceiptSchema {
  const purchaseOrderLineById = new Map(
    purchaseOrders.flatMap((purchaseOrder) =>
      purchaseOrder.items.map((line) => [line.id, line] as const),
    ),
  );

  return {
    code: '',
    receiptType: InventoryReceiptType.PURCHASE,
    assetType: value.assetType,
    receiptDate: value.receiptDate,
    supplierId,
    customerId: '',
    purchaseRequestId: '',
    productionOrderId: '',
    productionJobId: '',
    requiresIqc: value.requiresIqc === 'yes',
    note: '',
    reason: '',
    items: value.items.map((item) => {
      const poLine = purchaseOrderLineById.get(item.purchaseOrderItemId);

      const hasQuotationUnit =
        Boolean(poLine?.quotationUnit?.trim()) &&
        poLine?.quotationQuantity !== null &&
        poLine?.quotationQuantity !== undefined;

      let finalQuotationQty = item.quotationQuantity;
      if (
        finalQuotationQty === undefined &&
        hasQuotationUnit &&
        poLine.quantity > 0 &&
        item.quantity !== undefined
      ) {
        finalQuotationQty =
          Math.round(
            ((poLine.quotationQuantity! * item.quantity) / poLine.quantity) *
              1000,
          ) / 1000;
      }

      return {
        itemId: item.itemId,
        itemLabel: item.itemLabel,
        itemUnit: item.itemUnit,
        purchaseOrderItemId: item.purchaseOrderItemId,
        quantity: item.quantity,
        quotationQuantity: finalQuotationQty,
        unitPrice: poLine?.unitPrice ?? undefined,
        note: item.note,
      };
    }),
  };
}

function combinePurchaseOrderQueries(
  queryResults: UseQueryResult<PurchaseOrderDetail>[],
) {
  return {
    purchaseOrders: queryResults.flatMap((queryResult) =>
      queryResult.data ? [queryResult.data] : [],
    ),
    isPoFetching: queryResults.some((queryResult) => queryResult.isFetching),
  };
}

// Vỏ wizard "Nhập kho từ PO" — rập khuôn CreateQuotationForm.tsx, 3 bước thay vì 2. Khác với RFQ:
// "Lưu nháp" và "Xác nhận" ở đây đều là hành động server thật (backend luôn tạo DRAFT ở POST
// /inventory-receipts, "Xác nhận" gọi thêm confirm để chuyển DRAFT → PENDING_RECEIPT/PENDING_IQC)
// — không phải lưu cục bộ như RFQ. `useFormDraft` (localStorage) tách riêng, chỉ để khôi phục nếu
// người dùng refresh giữa chừng, tự lưu mỗi lần đổi bước qua `handleStepChange`.
export function CreateInventoryReceiptPurchaseForm() {
  const navigate = useNavigate({
    from: '/manage/inventory-receipts/create-receipt',
  });
  const queryClient = useQueryClient();
  const createReceiptFn = useServerFn(createInventoryReceipt);
  const confirmReceiptFn = useServerFn(confirmInventoryReceipt);

  const { draft, saveDraft, clearDraft } =
    useFormDraft<CreateInventoryReceiptPurchaseFormSchema>(
      'qlsx:draft:create-inventory-receipt-from-po-v5',
    );
  const draftRestoredRef = useRef(false);
  // "Lưu nháp" và "Xác nhận" đều đi qua form.handleSubmit() (cùng cần validate) — ref giữ hành
  // động nào vừa được bấm, đọc lại trong mutationFn/onSuccess. Dùng ref thay vì useState vì
  // mutationFn được đóng gói lúc useMutation dựng lên, đọc state ở đó sẽ bị stale closure; ref thì
  // luôn đọc giá trị mới nhất tại thời điểm gọi.
  const shouldConfirmRef = useRef(false);

  const { mutateAsync: createReceipt, isPending } = useMutation({
    mutationFn: async (value: CreateInventoryReceiptPurchaseFormSchema) => {
      const supplierId = purchaseOrders.at(0)?.supplier.id;
      if (
        !supplierId ||
        purchaseOrders.length !== value.purchaseOrderIds.length
      ) {
        throw new Error('Chưa tải xong đơn đặt hàng NCC — vui lòng thử lại.');
      }

      const payload = buildCreateInventoryReceiptPayload(
        value,
        purchaseOrders,
        supplierId,
      );
      const { id, stockKind } = await createReceiptFn({ data: payload });

      if (shouldConfirmRef.current) {
        await confirmReceiptFn({
          data: { receiptId: id, stockKind },
        });
      }
    },
    onSuccess: async () => {
      clearDraft();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-ledger'] }),
        // Xác nhận phiếu sinh phiếu IQC và đổi số "chờ xử lý" ở menu.
        queryClient.invalidateQueries({ queryKey: ['iqc'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]);
      toast.success(
        shouldConfirmRef.current
          ? 'Đã tạo và xác nhận phiếu nhập kho'
          : 'Đã lưu nháp phiếu nhập kho',
      );
      await navigate({
        to: '/manage/inventory-receipts',
        search: { page: 1, limit: 10 },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: {
      ...createInventoryReceiptPurchaseFormDefaultValues,
      receiptDate: getReceiptDateRange().max,
    },
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createInventoryReceiptPurchaseFormSchema,
    },
    onSubmit: ({ value }) => createReceipt(value).catch(() => undefined),
  });

  const [step, setStep] = useState<InventoryReceiptPurchaseWizardStep>('po');

  useEffect(() => {
    if (!draftRestoredRef.current && draft) {
      draftRestoredRef.current = true;
      restoreFormDraft(form, {
        ...draft,
        receiptDate: getReceiptDateRange().max,
      });
    }
  }, [draft, form]);

  const purchaseOrderIds = useField({ form, name: 'purchaseOrderIds' }).state
    .value;

  const { purchaseOrders, isPoFetching } = useQueries({
    queries: purchaseOrderIds.map((purchaseOrderId) =>
      purchaseOrderQueryOptions(purchaseOrderId),
    ),
    combine: combinePurchaseOrderQueries,
  });
  const supplierId = purchaseOrders.at(0)?.supplier.id ?? '';

  const hasAllPurchaseOrders =
    purchaseOrders.length > 0 &&
    purchaseOrders.length === purchaseOrderIds.length;

  // Tự động seed items ở cấp form ngay khi các PO được fetch, không phụ thuộc vào việc tab nào đang mount.
  // Tránh race condition khi người dùng chuyển bước nhanh dẫn đến items bị rỗng ("không có vật tư").
  // Đổi tập PO chỉ thêm dòng của PO mới tick và bỏ dòng của PO vừa bỏ tick; dòng của PO đã seed giữ
  // nguyên số lượng/ghi chú người dùng đã nhập (kể cả dòng đã xóa) — chỉ đối chiếu lại số còn lại.
  const seededPurchaseOrderIdsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!hasAllPurchaseOrders) return;

    const seededPurchaseOrderIds = seededPurchaseOrderIdsRef.current;
    const hasNewPurchaseOrder = purchaseOrders.some(
      (purchaseOrder) => !seededPurchaseOrderIds.has(purchaseOrder.id),
    );
    if (
      !hasNewPurchaseOrder &&
      seededPurchaseOrderIds.size === purchaseOrders.length
    )
      return;

    const purchaseOrderLines = purchaseOrders.flatMap((purchaseOrder) =>
      purchaseOrder.items.map((line) => ({
        line,
        purchaseOrderId: purchaseOrder.id,
        purchaseOrderCode: purchaseOrder.code,
        remaining: Math.max(line.quantity - line.receivedQuantity, 0),
      })),
    );
    const purchaseOrderLineById = new Map(
      purchaseOrderLines.map((purchaseOrderLine) => [
        purchaseOrderLine.line.id,
        purchaseOrderLine,
      ]),
    );

    // Một nháp khôi phục (hoặc dòng đã seed) có thể lỗi thời nếu một phiếu nhập khác lỡ được xác
    // nhận cho cùng PO sau đó — luôn đối chiếu lại remainingQuantity với PO mới nhất, nếu không
    // bước 3 hiện "còn lại" sai (số cũ, lớn hơn thực tế).
    const keptItems = form.state.values.items.flatMap((item) => {
      const purchaseOrderLine = purchaseOrderLineById.get(
        item.purchaseOrderItemId,
      );
      if (!purchaseOrderLine || purchaseOrderLine.remaining <= 0) return [];
      const { line: poLine, remaining } = purchaseOrderLine;
      const hasQuotationUnit =
        Boolean(poLine.quotationUnit?.trim()) &&
        poLine.quotationQuantity !== null;
      const currentQty =
        item.quantity === undefined
          ? remaining
          : Math.min(item.quantity, remaining);

      const quotationQty =
        item.quotationQuantity ??
        (hasQuotationUnit && poLine.quantity > 0
          ? Math.round(
              ((poLine.quotationQuantity! * currentQty) / poLine.quantity) *
                1000,
            ) / 1000
          : undefined);

      return [
        {
          ...item,
          quotationUnit: poLine.quotationUnit ?? null,
          orderedQuotationQuantity: poLine.quotationQuantity ?? null,
          quotationQuantity: quotationQty,
          remainingQuantity: remaining,
          quantity: currentQty,
        },
      ];
    });

    // Nháp vừa khôi phục đã mang sẵn dòng của các PO đã chọn — không seed lại chúng.
    const isRestoredDraft =
      draftRestoredRef.current &&
      seededPurchaseOrderIds.size === 0 &&
      form.state.values.items.length > 0;
    const newItems: InventoryReceiptPurchaseItemValue[] = purchaseOrderLines
      .filter(
        ({ purchaseOrderId, remaining }) =>
          remaining > 0 &&
          !isRestoredDraft &&
          !seededPurchaseOrderIds.has(purchaseOrderId),
      )
      .map(({ line, purchaseOrderCode, remaining }) => {
        const hasQuotationUnit =
          Boolean(line.quotationUnit?.trim()) &&
          line.quotationQuantity !== null;
        const initialQuotationQty =
          hasQuotationUnit && line.quantity > 0
            ? Math.round(
                ((line.quotationQuantity! * remaining) / line.quantity) * 1000,
              ) / 1000
            : undefined;

        return {
          purchaseOrderItemId: line.id,
          purchaseOrderCode,
          itemId: line.purchaseRequestItem.item.id,
          itemLabel: `${line.purchaseRequestItem.item.code} — ${line.purchaseRequestItem.item.name}`,
          itemUnit: line.purchaseRequestItem.item.unit.name,
          itemImage: line.purchaseRequestItem.item.image ?? null,
          itemOnHand: line.onHand,
          requestedQuantity: line.quantity,
          remainingQuantity: remaining,
          quantity: remaining,
          quotationUnit: line.quotationUnit ?? null,
          orderedQuotationQuantity: line.quotationQuantity ?? null,
          quotationQuantity: initialQuotationQty,
          note: line.purchaseRequestItem.note ?? '',
        };
      });

    seededPurchaseOrderIdsRef.current = new Set(
      purchaseOrders.map((purchaseOrder) => purchaseOrder.id),
    );
    form.setFieldValue('items', [...keptItems, ...newItems]);
  }, [purchaseOrders, hasAllPurchaseOrders, form]);

  function handleStepChange(nextStep: InventoryReceiptPurchaseWizardStep) {
    setStep(nextStep);
    saveDraft(form.state.values);
  }

  // `find` narrows the tab value back to a step without a cast; an unrecognised value simply doesn't switch steps. Delegates to the
  // typed `handleStepChange` above so the draft-on-step-change behavior stays in one place.
  function handleStepValueChange(value: unknown) {
    const nextStep = stepItems.find((item) => item.value === value);

    if (nextStep) {
      handleStepChange(nextStep.value);
    }
  }

  const { prevStep, prevLabel, nextStep, nextLabel } = getStepNav(
    stepItems,
    step,
  );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        form.handleSubmit();
      }}
      noValidate
      className="w-full space-y-4"
    >
      <div className="overflow-hidden rounded-lg bg-card shadow-card">
        <Tabs
          value={step}
          onValueChange={handleStepValueChange}
          className="gap-0"
        >
          <form.Subscribe
            selector={(state) => ({
              hasPurchaseOrder: state.values.purchaseOrderIds.length > 0,
              hasItems: state.values.items.length > 0,
            })}
          >
            {({ hasPurchaseOrder, hasItems }) => (
              <CreateInventoryReceiptPurchaseStepsTabs
                canGoToPreview={hasPurchaseOrder}
                canGoToItems={hasPurchaseOrder && hasItems}
              />
            )}
          </form.Subscribe>

          <TabsContent value="po" keepMounted className="m-0 outline-none">
            <CreateInventoryReceiptPurchasePickerSection
              form={form}
              disabled={isPending}
              lockedSupplierId={supplierId}
            />
          </TabsContent>
          <TabsContent value="preview" keepMounted className="m-0 outline-none">
            <CreateInventoryReceiptPurchasePreviewSection
              form={form}
              disabled={isPending}
              purchaseOrders={purchaseOrders}
              isPoFetching={isPoFetching}
            />
          </TabsContent>
          <TabsContent value="items" keepMounted className="m-0 outline-none">
            <CreateInventoryReceiptPurchaseItemsSection
              form={form}
              disabled={isPending}
              isPoFetching={isPoFetching}
            />
            <CreateInventoryReceiptPurchaseConfirmSection
              form={form}
              disabled={isPending}
              purchaseOrders={purchaseOrders}
            />
          </TabsContent>
        </Tabs>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
          {prevStep ? (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              disabled={isPending}
              onClick={() => handleStepChange(prevStep)}
            >
              <AltArrowLeft className="size-4" />
              {prevLabel}
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              disabled={isPending}
              onClick={() =>
                void navigate({
                  to: '/manage/inventory-receipts',
                  search: { page: 1, limit: 10 },
                })
              }
            >
              Thoát
            </Button>
          )}

          {nextStep ? (
            <form.Subscribe
              selector={(state) => ({
                hasPurchaseOrder: state.values.purchaseOrderIds.length > 0,
                hasItems: state.values.items.length > 0,
              })}
            >
              {({ hasPurchaseOrder, hasItems }) => {
                const canAdvance =
                  step === 'po'
                    ? hasPurchaseOrder
                    : step === 'preview'
                      ? hasPurchaseOrder && hasItems && !isPoFetching
                      : hasItems;

                return (
                  <Button
                    type="button"
                    disabled={!canAdvance}
                    onClick={() => handleStepChange(nextStep)}
                  >
                    {isPoFetching && step === 'preview' ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Đang tải vật tư…
                      </>
                    ) : (
                      <>
                        {nextLabel}
                        <AltArrowRight className="size-4" />
                      </>
                    )}
                  </Button>
                );
              }}
            </form.Subscribe>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => {
                  shouldConfirmRef.current = false;
                  if (form.state.isSubmitting) return;
                  form.handleSubmit();
                }}
              >
                <Diskette className="size-4" />
                Lưu nháp
              </Button>
              <form.Subscribe
                selector={(state) => ({
                  canSubmit: state.canSubmit,
                  isSubmitting: state.isSubmitting,
                  requiresIqc: state.values.requiresIqc,
                })}
              >
                {({ canSubmit, isSubmitting, requiresIqc }) => (
                  <Button
                    type="button"
                    disabled={!canSubmit || isSubmitting || isPending}
                    onClick={() => {
                      shouldConfirmRef.current = true;
                      if (form.state.isSubmitting) return;
                      form.handleSubmit();
                    }}
                  >
                    {isSubmitting || isPending ? (
                      <>
                        <Loader2 className="animate-spin" />
                        Đang xử lý
                      </>
                    ) : (
                      <>
                        <CheckCircle className="size-4" />
                        {requiresIqc === 'yes'
                          ? 'Xác nhận & Gửi IQC'
                          : 'Xác nhận (Chờ nhập kho)'}
                      </>
                    )}
                  </Button>
                )}
              </form.Subscribe>
            </div>
          )}
        </div>
      </div>

      <CreateInventoryReceiptPurchaseHelpPanel />
    </form>
  );
}
