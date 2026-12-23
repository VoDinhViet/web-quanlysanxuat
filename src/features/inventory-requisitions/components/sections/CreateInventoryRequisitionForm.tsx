import { revalidateLogic, useField } from '@tanstack/react-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { format } from 'date-fns';
import { ArrowLeft, ArrowRight, Loader2, Save } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Key } from 'react-aria-components';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { currentUserQueryOptions } from '@/features/auth/api';
import { requisitionLinesQueryOptions } from '@/features/inventory-requisitions/api/options';
import { createInventoryRequisition } from '@/features/inventory-requisitions/api/server-functions/create-inventory-requisition.api';
import { CreateInventoryRequisitionInfoSection } from '@/features/inventory-requisitions/components/sections/CreateInventoryRequisitionInfoSection';
import { CreateInventoryRequisitionItemsSection } from '@/features/inventory-requisitions/components/sections/CreateInventoryRequisitionItemsSection';
import { CreateInventoryRequisitionPickerSection } from '@/features/inventory-requisitions/components/sections/CreateInventoryRequisitionPickerSection';
import { CreateInventoryRequisitionSourceSection } from '@/features/inventory-requisitions/components/sections/CreateInventoryRequisitionSourceSection';
import type { CreateInventoryRequisitionWizardStep } from '@/features/inventory-requisitions/components/sections/CreateInventoryRequisitionStepsTabs';
import {
  CreateInventoryRequisitionStepsTabs,
  createInventoryRequisitionStepItems,
} from '@/features/inventory-requisitions/components/sections/CreateInventoryRequisitionStepsTabs';
import type { CreateInventoryRequisitionSchema } from '@/features/inventory-requisitions/schemas/create-inventory-requisition.schema';
import {
  createInventoryRequisitionFormDefaultValues,
  createInventoryRequisitionSchema,
  toRequisitionLineSnapshot,
} from '@/features/inventory-requisitions/schemas/create-inventory-requisition.schema';
import { productionJobQueryOptions } from '@/features/production-jobs/api';
import { useAppForm } from '@/hooks/use-app-form';
import { useAutoFocusFirstField } from '@/hooks/use-autofocus-first-field';
import { vnZone } from '@/lib/time';
import { InventoryRequisitionType } from '@/lib/types/inventory-requisition.type';
import { getStepNav } from '@/lib/wizard-steps';

export function CreateInventoryRequisitionForm() {
  const navigate = useNavigate({
    from: '/manage/inventory-requisitions/create',
  });
  const search = useSearch({
    from: '/(authed)/manage_/inventory-requisitions_/create',
  });
  const queryClient = useQueryClient();
  const createInventoryRequisitionFn = useServerFn(createInventoryRequisition);

  const initialType =
    search.type ?? createInventoryRequisitionFormDefaultValues.type;
  const initialJobId =
    search.productionJobId ??
    createInventoryRequisitionFormDefaultValues.productionJobId;

  const { data: currentUser } = useQuery(currentUserQueryOptions);

  async function refreshPickedLines() {
    const { type, productionJobId, productionJobOperationId, items } =
      form.state.values;
    const isFromJob = type === InventoryRequisitionType.PRODUCTION;

    const refreshedItems = await Promise.all(
      items.map(async (item) => {
        const lines = await queryClient.fetchQuery({
          ...requisitionLinesQueryOptions({
            productionJobId: isFromJob ? productionJobId : undefined,
            productionJobOperationId:
              isFromJob && productionJobOperationId
                ? productionJobOperationId
                : undefined,
            page: 1,
            limit: 100,
            q: item.line.itemCode,
          }),
          staleTime: 0,
        });
        const line = lines.data.find((found) => found.item.id === item.itemId);
        if (!line) return item;
        return { ...item, line: toRequisitionLineSnapshot(line) };
      }),
    );

    form.setFieldValue('items', refreshedItems);
    await queryClient.invalidateQueries({
      queryKey: ['inventory-requisitions', 'lines'],
    });
  }

  const { mutateAsync: create, isPending } = useMutation({
    mutationFn: (value: CreateInventoryRequisitionSchema) =>
      createInventoryRequisitionFn({ data: value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['inventory-requisitions'],
      });
      toast.success('Đã tạo phiếu lãnh vật tư');
      await navigate({
        to: '/manage/inventory-requisitions',
        search: { page: 1, limit: 10 },
      });
    },
    onError: async (error) => {
      toast.error(error.message);
      await refreshPickedLines();
    },
  });

  const form = useAppForm({
    defaultValues: {
      ...createInventoryRequisitionFormDefaultValues,
      requisitionDate: format(new Date(), "yyyy-MM-dd'T'HH:mm", {
        in: vnZone,
      }),
      type: initialType,
      departmentId: currentUser?.departmentId ?? '',
      productionJobId: initialJobId,
      productionJobOperationId: search.productionJobOperationId ?? '',
    },
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createInventoryRequisitionSchema,
    },
    onSubmit: ({ value }) => create(value).catch(() => undefined),
  });

  const [step, setStep] = useState<CreateInventoryRequisitionWizardStep>(
    initialJobId ? 'items' : 'source',
  );

  const type = useField({ form, name: 'type' }).state.value;
  const isJobFlow = type === InventoryRequisitionType.PRODUCTION;
  const productionJobId = useField({ form, name: 'productionJobId' }).state
    .value;
  const productionJobOperationId = useField({
    form,
    name: 'productionJobOperationId',
  }).state.value;
  const items = useField({ form, name: 'items' }).state.value;

  const prevSourceRef = useRef({
    type,
    productionJobId,
    productionJobOperationId,
  });
  useEffect(() => {
    const prev = prevSourceRef.current;
    prevSourceRef.current = { type, productionJobId, productionJobOperationId };
    if (
      prev.type === type &&
      prev.productionJobId === productionJobId &&
      prev.productionJobOperationId === productionJobOperationId
    ) {
      return;
    }
    form.setFieldValue('items', []);
    if (prev.productionJobId !== productionJobId) {
      form.setFieldValue('productionJobOperationId', '');
    }
    if (type !== InventoryRequisitionType.PRODUCTION) {
      form.setFieldValue('productionJobId', '');
    }
  }, [type, productionJobId, productionJobOperationId, form]);

  const jobQuery = useQuery({
    ...productionJobQueryOptions(productionJobId),
    enabled: isJobFlow && Boolean(productionJobId),
  });
  const appliedJobIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!productionJobId) {
      appliedJobIdRef.current = null;
      form.setFieldValue('productionOrderId', '');
      return;
    }
    const job = jobQuery.data;
    if (!job || appliedJobIdRef.current === job.id) return;
    appliedJobIdRef.current = job.id;
    form.setFieldValue('productionOrderId', job.productionOrderId);
  }, [productionJobId, jobQuery.data, form]);

  const canGoToItems = !isJobFlow || Boolean(productionJobId);
  const canGoToInfo = items.length > 0;

  const canAdvance = step === 'source' ? canGoToItems : canGoToInfo;

  function handleStepChange(key: Key) {
    const nextStep = createInventoryRequisitionStepItems.find(
      (item) => item.value === String(key),
    );
    if (nextStep) setStep(nextStep.value);
  }

  const { prevStep, prevLabel, nextStep, nextLabel } = getStepNav(
    createInventoryRequisitionStepItems,
    step,
  );

  const formRef = useAutoFocusFirstField<HTMLFormElement>();

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        form.handleSubmit();
      }}
      noValidate
      className="overflow-hidden rounded-lg bg-card shadow-card"
    >
      <Tabs value={step} onValueChange={handleStepChange} className="gap-0">
        <CreateInventoryRequisitionStepsTabs
          canGoToItems={canGoToItems}
          canGoToInfo={canGoToInfo}
        />

        <TabsContent value="source" className="m-0 outline-none">
          <CreateInventoryRequisitionSourceSection
            form={form}
            disabled={isPending}
          />
        </TabsContent>
        <TabsContent value="items" className="m-0 outline-none">
          <CreateInventoryRequisitionPickerSection
            form={form}
            disabled={isPending}
          />
        </TabsContent>
        <TabsContent value="info" className="m-0 outline-none">
          <CreateInventoryRequisitionInfoSection
            form={form}
            disabled={isPending}
          />
          <CreateInventoryRequisitionItemsSection
            form={form}
            disabled={isPending}
          />
        </TabsContent>
      </Tabs>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-5">
        {prevStep ? (
          <Button
            type="button"
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            disabled={isPending}
            onClick={() => setStep(prevStep)}
          >
            <ArrowLeft className="size-4" />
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
                to: '/manage/inventory-requisitions',
                search: { page: 1, limit: 10 },
              })
            }
          >
            Thoát
          </Button>
        )}

        {nextStep ? (
          <Button
            type="button"
            disabled={!canAdvance}
            onClick={() => setStep(nextStep)}
          >
            {nextLabel}
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                disabled={!canSubmit || isSubmitting || isPending}
              >
                {isSubmitting || isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Đang lưu
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    Tạo phiếu lãnh
                  </>
                )}
              </Button>
            )}
          </form.Subscribe>
        )}
      </div>
    </form>
  );
}
