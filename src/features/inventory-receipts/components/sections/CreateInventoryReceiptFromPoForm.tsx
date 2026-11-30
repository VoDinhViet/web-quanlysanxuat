import { format } from "date-fns"
import { useEffect, useRef, useState } from "react"
import { revalidateLogic, useField } from "@tanstack/react-form"
import { useNavigate } from "@tanstack/react-router"
import { useServerFn } from "@tanstack/react-start"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  AltArrowLeft,
  AltArrowRight,
  CheckCircle,
  Diskette,
} from "@solar-icons/react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { CreateInventoryReceiptFromPoConfirmSection } from "@/features/inventory-receipts/components/sections/CreateInventoryReceiptFromPoConfirmSection"
import { CreateInventoryReceiptFromPoHelpPanel } from "@/features/inventory-receipts/components/composites/CreateInventoryReceiptFromPoHelpPanel"
import { CreateInventoryReceiptFromPoItemsSection } from "@/features/inventory-receipts/components/sections/CreateInventoryReceiptFromPoItemsSection"
import { CreateInventoryReceiptFromPoPickerSection } from "@/features/inventory-receipts/components/sections/CreateInventoryReceiptFromPoPickerSection"
import { CreateInventoryReceiptFromPoPreviewSection } from "@/features/inventory-receipts/components/sections/CreateInventoryReceiptFromPoPreviewSection"
import {
  CreateInventoryReceiptFromPoStepsTabs,
  stepItems,
} from "@/features/inventory-receipts/components/sections/CreateInventoryReceiptFromPoStepsTabs"
import { confirmInventoryReceipt } from "@/features/inventory-receipts/api/server-functions/confirm-inventory-receipt.api"
import { createInventoryReceipt } from "@/features/inventory-receipts/api/server-functions/create-inventory-receipt.api"
import {
  createInventoryReceiptFromPoFormDefaultValues,
  createInventoryReceiptFromPoFormSchema,
} from "@/features/inventory-receipts/schemas/create-inventory-receipt-from-po.schema"
import { purchaseOrderQueryOptions } from "@/features/purchase-orders/api"
import { useAppForm } from "@/hooks/use-app-form"
import { restoreFormDraft, useFormDraft } from "@/hooks/use-form-draft"
import { vnZone } from "@/lib/time"
import { InventoryReceiptType } from "@/lib/types/inventory-receipt.type"
import { getStepNav } from "@/lib/wizard-steps"
import type { InventoryReceiptFromPoWizardStep } from "@/features/inventory-receipts/components/sections/CreateInventoryReceiptFromPoStepsTabs"
import type { CreateInventoryReceiptSchema } from "@/features/inventory-receipts/schemas/create-inventory-receipt.schema"
import type {
  CreateInventoryReceiptFromPoFormSchema,
  InventoryReceiptFromPoItemValue,
} from "@/features/inventory-receipts/schemas/create-inventory-receipt-from-po.schema"
import type { PurchaseOrderDetail } from "@/lib/types/purchase-order.type"

// Ghép giá trị wizard-local (UI-only field) + PO đã fetch thành đúng payload
// CreateInventoryReceiptSchema mà createInventoryReceipt server function cần — không có ô nhập
// tay nào cho supplierId/receiptDate/unitPrice trong 3 bước, tất cả tự suy ra từ PO.
function buildCreateInventoryReceiptPayload(
  value: CreateInventoryReceiptFromPoFormSchema,
  purchaseOrder: PurchaseOrderDetail,
  receiptDate: string
): CreateInventoryReceiptSchema {
  return {
    code: "",
    receiptType: InventoryReceiptType.PURCHASE,
    assetType: value.assetType,
    receiptDate,
    supplierId: purchaseOrder.supplier.id,
    clientId: "",
    purchaseRequestId: "",
    productionOrderId: "",
    productionJobId: "",
    purchaseOrderId: value.purchaseOrderId,
    requiresIqc: value.requiresIqc === "yes",
    note: "",
    reason: "",
    items: value.items.map((item) => {
      const poLine = purchaseOrder.items.find(
        (line) => line.id === item.purchaseOrderItemId
      )

      const hasQuotationUnit =
        Boolean(poLine?.quotationUnit?.trim()) &&
        poLine?.quotationQuantity !== null &&
        poLine?.quotationQuantity !== undefined

      let finalQuotationQty = item.quotationQuantity
      if (
        (finalQuotationQty === undefined || finalQuotationQty === null) &&
        hasQuotationUnit &&
        poLine &&
        poLine.quantity > 0 &&
        item.quantity !== undefined
      ) {
        finalQuotationQty =
          Math.round(
            ((poLine.quotationQuantity! * item.quantity) / poLine.quantity) *
              1000
          ) / 1000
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
      }
    }),
  }
}

// Vỏ wizard "Nhập kho từ PO" — rập khuôn CreateQuotationForm.tsx, 3 bước thay vì 2. Khác với RFQ:
// "Lưu nháp" và "Xác nhận" ở đây đều là hành động server thật (backend luôn tạo DRAFT ở POST
// /inventory-receipts, "Xác nhận" gọi thêm confirm để chuyển DRAFT → PENDING_RECEIPT/PENDING_IQC)
// — không phải lưu cục bộ như RFQ. `useFormDraft` (localStorage) tách riêng, chỉ để khôi phục nếu
// người dùng refresh giữa chừng, tự lưu mỗi lần đổi bước qua `handleStepChange`.
export function CreateInventoryReceiptFromPoForm() {
  const navigate = useNavigate({
    from: "/manage/inventory-receipts/create-receipt",
  })
  const queryClient = useQueryClient()
  const createReceiptFn = useServerFn(createInventoryReceipt)
  const confirmReceiptFn = useServerFn(confirmInventoryReceipt)

  const { draft, saveDraft, clearDraft } =
    useFormDraft<CreateInventoryReceiptFromPoFormSchema>(
      "qlsx:draft:create-inventory-receipt-from-po-v4"
    )
  const draftRestoredRef = useRef(false)
  // "Lưu nháp" và "Xác nhận" đều đi qua form.handleSubmit() (cùng cần validate) — ref giữ hành
  // động nào vừa được bấm, đọc lại trong mutationFn/onSuccess. Dùng ref thay vì useState vì
  // mutationFn được đóng gói lúc useMutation dựng lên, đọc state ở đó sẽ bị stale closure; ref thì
  // luôn đọc giá trị mới nhất tại thời điểm gọi.
  const shouldConfirmRef = useRef(false)

  const { mutate: createReceipt, isPending } = useMutation({
    mutationFn: async (value: CreateInventoryReceiptFromPoFormSchema) => {
      if (!purchaseOrder) {
        throw new Error("Chưa chọn đơn mua hàng — vui lòng chọn PO khác.")
      }

      const receiptDate = format(new Date(), "yyyy-MM-dd", { in: vnZone })
      const payload = buildCreateInventoryReceiptPayload(
        value,
        purchaseOrder,
        receiptDate
      )
      const { id, stockKind } = await createReceiptFn({ data: payload })

      if (shouldConfirmRef.current) {
        await confirmReceiptFn({
          data: { receiptId: id, stockKind },
        })
      }
    },
    onSuccess: async () => {
      clearDraft()
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["inventory-receipts"] }),
        queryClient.invalidateQueries({ queryKey: ["purchase-orders"] }),
        queryClient.invalidateQueries({ queryKey: ["purchase-ledger"] }),
      ])
      toast.success(
        shouldConfirmRef.current
          ? "Đã tạo và xác nhận phiếu nhập kho"
          : "Đã lưu nháp phiếu nhập kho"
      )
      await navigate({
        to: "/manage/inventory-receipts",
        search: { page: 1, limit: 10 },
      })
    },
    onError: (error) => toast.error(error.message),
  })

  const form = useAppForm({
    defaultValues: createInventoryReceiptFromPoFormDefaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createInventoryReceiptFromPoFormSchema,
    },
    onSubmit: ({ value }) => createReceipt(value),
  })

  const [step, setStep] = useState<InventoryReceiptFromPoWizardStep>("po")

  useEffect(() => {
    if (!draftRestoredRef.current && draft) {
      draftRestoredRef.current = true
      restoreFormDraft(form, draft)
    }
  }, [draft, form])

  const purchaseOrderId = useField({ form, name: "purchaseOrderId" }).state
    .value

  const { data: purchaseOrder, isFetching: isPoFetching } = useQuery({
    ...purchaseOrderQueryOptions(purchaseOrderId),
    enabled: Boolean(purchaseOrderId),
  })

  // Tự động seed items ở cấp form ngay khi PO được fetch, không phụ thuộc vào việc tab nào đang mount.
  // Tránh race condition khi người dùng chuyển bước nhanh dẫn đến items bị rỗng ("không có vật tư").
  const seededForPoRef = useRef<string | null>(null)
  useEffect(() => {
    if (!purchaseOrder) return
    if (seededForPoRef.current === purchaseOrder.id) return

    const remainingByLineId = new Map(
      purchaseOrder.items.map((line) => [
        line.id,
        Math.max(line.quantity - line.receivedQuantity, 0),
      ])
    )

    // Nếu vừa khôi phục draft thành công cho chính PO này và đã có items, giữ lại quantity/note
    // người dùng đã nhập — nhưng vẫn phải đối chiếu lại remainingQuantity với PO mới nhất: nháp có
    // thể đã lỗi thời nếu một phiếu nhập khác lỡ được xác nhận cho cùng PO sau khi nháp được lưu,
    // nếu không bước 3 hiện "còn lại" sai (số cũ, lớn hơn thực tế).
    if (
      draftRestoredRef.current &&
      form.state.values.purchaseOrderId === purchaseOrder.id &&
      form.state.values.items.length > 0
    ) {
      seededForPoRef.current = purchaseOrder.id

      const reconciledItems = form.state.values.items
        .map((item) => {
          const poLine = purchaseOrder.items.find(
            (line) => line.id === item.purchaseOrderItemId
          )
          const remaining = remainingByLineId.get(item.purchaseOrderItemId) ?? 0
          const hasQuotationUnit =
            Boolean(poLine?.quotationUnit?.trim()) &&
            poLine?.quotationQuantity !== null &&
            poLine?.quotationQuantity !== undefined
          const currentQty =
            item.quantity === undefined
              ? remaining
              : Math.min(item.quantity, remaining)

          const quotationQty =
            item.quotationQuantity ??
            (hasQuotationUnit && poLine && poLine.quantity > 0
              ? Math.round(
                  ((poLine.quotationQuantity! * currentQty) / poLine.quantity) *
                    1000
                ) / 1000
              : undefined)

          return {
            ...item,
            quotationUnit: poLine?.quotationUnit ?? null,
            orderedQuotationQuantity: poLine?.quotationQuantity ?? null,
            quotationQuantity: quotationQty,
            remainingQuantity: remaining,
            quantity: currentQty,
          }
        })
        .filter((item) => item.remainingQuantity > 0)

      form.setFieldValue("items", reconciledItems)
      return
    }

    seededForPoRef.current = purchaseOrder.id

    const items: InventoryReceiptFromPoItemValue[] = purchaseOrder.items
      .map((line) => {
        const remaining = remainingByLineId.get(line.id) ?? 0
        const hasQuotationUnit =
          Boolean(line.quotationUnit?.trim()) &&
          line.quotationQuantity !== null &&
          line.quotationQuantity !== undefined
        const initialQuotationQty =
          hasQuotationUnit && line.quantity > 0
            ? Math.round(
                ((line.quotationQuantity! * remaining) / line.quantity) * 1000
              ) / 1000
            : undefined

        return {
          purchaseOrderItemId: line.id,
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
          note: line.purchaseRequestItem.note ?? "",
        }
      })
      .filter((item) => item.remainingQuantity > 0)

    form.setFieldValue("items", items)
  }, [purchaseOrder, form])

  function handleStepChange(nextStep: InventoryReceiptFromPoWizardStep) {
    setStep(nextStep)
    saveDraft(form.state.values)
  }

  // `find` narrows the tab value back to a step without a cast; an unrecognised value simply doesn't switch steps. Delegates to the
  // typed `handleStepChange` above so the draft-on-step-change behavior stays in one place.
  function handleStepValueChange(value: unknown) {
    const nextStep = stepItems.find((item) => item.value === value)

    if (nextStep) {
      handleStepChange(nextStep.value)
    }
  }

  const { prevStep, prevLabel, nextStep, nextLabel } = getStepNav(
    stepItems,
    step
  )

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        if (form.state.isSubmitting) return
        form.handleSubmit()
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
              hasPurchaseOrder: Boolean(state.values.purchaseOrderId),
              hasItems: state.values.items.length > 0,
            })}
          >
            {({ hasPurchaseOrder, hasItems }) => (
              <CreateInventoryReceiptFromPoStepsTabs
                canGoToPreview={hasPurchaseOrder}
                canGoToItems={hasPurchaseOrder && hasItems}
              />
            )}
          </form.Subscribe>

          <TabsContent value="po" keepMounted className="m-0 outline-none">
            <CreateInventoryReceiptFromPoPickerSection
              form={form}
              disabled={isPending}
            />
          </TabsContent>
          <TabsContent value="preview" keepMounted className="m-0 outline-none">
            <CreateInventoryReceiptFromPoPreviewSection
              form={form}
              disabled={isPending}
            />
          </TabsContent>
          <TabsContent value="items" keepMounted className="m-0 outline-none">
            <CreateInventoryReceiptFromPoItemsSection
              form={form}
              disabled={isPending}
            />
            <CreateInventoryReceiptFromPoConfirmSection
              form={form}
              disabled={isPending}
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
                  to: "/manage/inventory-receipts",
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
                hasPurchaseOrder: Boolean(state.values.purchaseOrderId),
                hasItems: state.values.items.length > 0,
              })}
            >
              {({ hasPurchaseOrder, hasItems }) => {
                const canAdvance =
                  step === "po"
                    ? hasPurchaseOrder
                    : step === "preview"
                      ? hasPurchaseOrder && hasItems && !isPoFetching
                      : hasItems

                return (
                  <Button
                    type="button"
                    disabled={!canAdvance}
                    onClick={() => handleStepChange(nextStep)}
                  >
                    {isPoFetching && step === "preview" ? (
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
                )
              }}
            </form.Subscribe>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => {
                  shouldConfirmRef.current = false
                  if (form.state.isSubmitting) return
                  form.handleSubmit()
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
                      shouldConfirmRef.current = true
                      if (form.state.isSubmitting) return
                      form.handleSubmit()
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
                        {requiresIqc === "yes"
                          ? "Xác nhận & Gửi IQC"
                          : "Xác nhận (Chờ nhập kho)"}
                      </>
                    )}
                  </Button>
                )}
              </form.Subscribe>
            </div>
          )}
        </div>
      </div>

      <CreateInventoryReceiptFromPoHelpPanel />
    </form>
  )
}
