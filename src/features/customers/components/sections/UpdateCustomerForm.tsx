import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { updateCustomer } from '@/features/customers/api/server-functions/update-customer.api';
import { UpdateCustomerContactsSection } from '@/features/customers/components/sections/UpdateCustomerContactsSection';
import { UpdateCustomerInfoSection } from '@/features/customers/components/sections/UpdateCustomerInfoSection';
import type { UpdateCustomerSchema } from '@/features/customers/schemas/update-customer.schema';
import { updateCustomerSchema } from '@/features/customers/schemas/update-customer.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { Customer } from '@/lib/types/customer.type';

// Customer → raw form values: nullable fields become "", contacts drop the
// server-assigned id/isPrimary back down to the editable shape (isPrimary is
// re-derived from array order on submit, see customerContactsSchema).
function getCustomerDefaultValues(customer: Customer): UpdateCustomerSchema {
  return {
    customerId: customer.id,
    code: customer.code,
    name: customer.name,
    customerGroupId: customer.group.id,
    taxCode: customer.taxCode ?? '',
    phoneNumber: customer.phoneNumber ?? '',
    email: customer.email ?? '',
    address: customer.address ?? '',
    note: customer.note ?? '',
    status: customer.status,
    contacts: customer.contacts.map((contact) => ({
      id: contact.id,
      name: contact.name,
      position: contact.position ?? '',
      phoneNumber: contact.phoneNumber ?? '',
      email: contact.email ?? '',
      note: contact.note ?? '',
    })),
  };
}

type UpdateCustomerFormProps = {
  customer: Customer;
};

export function UpdateCustomerForm({ customer }: UpdateCustomerFormProps) {
  const navigate = useNavigate({
    from: '/manage/customers/$customerId/update',
  });
  const queryClient = useQueryClient();
  const updateCustomerFn = useServerFn(updateCustomer);

  const { mutateAsync: update, isPending } = useMutation({
    mutationFn: (value: UpdateCustomerSchema) =>
      updateCustomerFn({ data: value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['customers'] });
      await navigate({
        to: '/manage/customers',
        search: { page: 1, limit: 10 },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: getCustomerDefaultValues(customer),
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: updateCustomerSchema,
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
        <UpdateCustomerInfoSection form={form} disabled={isPending} />

        <UpdateCustomerContactsSection form={form} disabled={isPending} />

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-4 py-4 sm:px-5">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() =>
              void navigate({
                to: '/manage/customers',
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
