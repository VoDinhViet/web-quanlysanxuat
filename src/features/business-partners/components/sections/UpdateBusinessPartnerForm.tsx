import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { updateBusinessPartner } from '@/features/business-partners/api/server-functions/update-business-partner.api';
import { UpdateBusinessPartnerInfoSection } from '@/features/business-partners/components/sections/UpdateBusinessPartnerInfoSection';
import { UpdatePartnerPeopleSection } from '@/features/business-partners/components/sections/UpdatePartnerPeopleSection';
import type { UpdateBusinessPartnerSchema } from '@/features/business-partners/schemas/update-business-partner.schema';
import { updateBusinessPartnerSchema } from '@/features/business-partners/schemas/update-business-partner.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { BusinessPartner } from '@/lib/types/business-partner.type';

// BusinessPartner → raw form values: nullable fields become "", people drop the
// server-assigned id/isPrimary back down to the editable shape (isPrimary is
// re-derived from array order on submit, see partnerPeopleSchema).
function getBusinessPartnerDefaultValues(
  partner: BusinessPartner,
): UpdateBusinessPartnerSchema {
  return {
    partnerId: partner.id,
    code: partner.code,
    name: partner.name,
    partnerGroupId: partner.group.id,
    taxCode: partner.taxCode ?? '',
    phoneNumber: partner.phoneNumber ?? '',
    email: partner.email ?? '',
    address: partner.address ?? '',
    note: partner.note ?? '',
    status: partner.status,
    people: partner.people.map((person) => ({
      id: person.id,
      name: person.name,
      position: person.position ?? '',
      phoneNumber: person.phoneNumber ?? '',
      email: person.email ?? '',
      note: person.note ?? '',
    })),
  };
}

type UpdateBusinessPartnerFormProps = {
  partner: BusinessPartner;
};

export function UpdateBusinessPartnerForm({
  partner,
}: UpdateBusinessPartnerFormProps) {
  const navigate = useNavigate({
    from: '/manage/business-partners/$partnerId/update',
  });
  const queryClient = useQueryClient();
  const updateBusinessPartnerFn = useServerFn(updateBusinessPartner);

  const { mutateAsync: update, isPending } = useMutation({
    mutationFn: (value: UpdateBusinessPartnerSchema) =>
      updateBusinessPartnerFn({ data: value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['business-partners'] });
      await navigate({
        to: '/manage/business-partners',
        search: { page: 1, limit: 10 },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: getBusinessPartnerDefaultValues(partner),
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: updateBusinessPartnerSchema,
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
        <UpdateBusinessPartnerInfoSection form={form} disabled={isPending} />

        <UpdatePartnerPeopleSection form={form} disabled={isPending} />

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-4 py-4 sm:px-5">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() =>
              void navigate({
                to: '/manage/business-partners',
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
