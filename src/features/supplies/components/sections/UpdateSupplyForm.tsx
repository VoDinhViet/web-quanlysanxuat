import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { updateSupply } from '@/features/supplies/api/server-functions/update-supply.api';
import { UpdateSupplyExtendedSection } from '@/features/supplies/components/sections/UpdateSupplyExtendedSection';
import { UpdateSupplyInfoSection } from '@/features/supplies/components/sections/UpdateSupplyInfoSection';
import type { UpdateSupplySchema } from '@/features/supplies/schemas/update-supply.schema';
import { updateSupplySchema } from '@/features/supplies/schemas/update-supply.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { Supply } from '@/lib/types/supply.type';

// Supply → raw form values: nullable fields become "", specificWeight stays
// number | undefined for the NumberField (null → undefined).
function getSupplyDefaultValues(supply: Supply): UpdateSupplySchema {
  return {
    supplyId: supply.id,
    code: supply.code,
    name: supply.name,
    unitId: supply.unit.id,
    partnerId: supply.partner?.id ?? '',
    itemCategoryId: supply.itemCategory?.id ?? '',
    image: supply.image,
    status: supply.status,
    note: supply.note ?? '',
    supplierId: supply.supplier?.id ?? '',
    minStock: supply.minStock,
    vatPercent: supply.vatPercent,
    supplyGrade: supply.supplyGrade ?? '',
    technicalStandard: supply.technicalStandard ?? '',
    dimensions: supply.dimensions ?? '',
    specificWeight: supply.specificWeight ?? undefined,
    colorSurface: supply.colorSurface ?? '',
    description: supply.description ?? '',
    origin: supply.origin ?? '',
    leadTime: supply.leadTime ?? '',
  };
}

type UpdateSupplyFormProps = {
  supply: Supply;
};

export function UpdateSupplyForm({ supply }: UpdateSupplyFormProps) {
  const navigate = useNavigate({
    from: '/manage/supplies/$supplyId/update',
  });
  const queryClient = useQueryClient();
  const updateSupplyFn = useServerFn(updateSupply);

  const { mutateAsync: update, isPending } = useMutation({
    mutationFn: (value: UpdateSupplySchema) => updateSupplyFn({ data: value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['supplies'] });
      await navigate({
        to: '/manage/supplies',
        search: { page: 1, limit: 10 },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: getSupplyDefaultValues(supply),
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: updateSupplySchema,
    },
    onSubmit: ({ value }) => update(value).catch(() => undefined),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        form.handleSubmit();
      }}
      noValidate
      className="space-y-6"
    >
      <div className="overflow-hidden rounded-lg bg-card shadow-card">
        <UpdateSupplyInfoSection
          form={form}
          disabled={isPending}
          selectedPartner={
            supply.partner
              ? { value: supply.partner.id, label: supply.partner.name }
              : undefined
          }
        />

        <UpdateSupplyExtendedSection form={form} disabled={isPending} />

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-4 py-4 sm:px-5">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() =>
              void navigate({
                to: '/manage/supplies',
                search: { page: 1, limit: 10 },
              })
            }
          >
            Thoát
          </Button>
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
                    <Save />
                    Lưu thay đổi
                  </>
                )}
              </Button>
            )}
          </form.Subscribe>
        </div>
      </div>
    </form>
  );
}
