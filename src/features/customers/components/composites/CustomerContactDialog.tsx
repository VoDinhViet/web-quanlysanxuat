import { revalidateLogic } from '@tanstack/react-form';
import { Check } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { CustomerContactInput } from '@/features/customers/schemas/customer-contact.schema';
import { customerContactFormSchema } from '@/features/customers/schemas/customer-contact.schema';
import { useAppForm } from '@/hooks/use-app-form';

export const emptyContact: CustomerContactInput = {
  name: '',
  position: '',
  phoneNumber: '',
  email: '',
  note: '',
};

type CustomerContactDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // `null` = add mode; a contact value = edit mode.
  initialValue: CustomerContactInput | null;
  onSubmit: (value: CustomerContactInput) => void;
};

export function CustomerContactDialog({
  open,
  onOpenChange,
  initialValue,
  onSubmit,
}: CustomerContactDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="shadow-lg ring-0 sm:max-w-lg">
        {/* The dialog unmounts content while closed, so this form re-mounts on each
            open and its state seeds fresh from `initialValue`. */}
        <CustomerContactDialogForm
          initialValue={initialValue}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

type CustomerContactDialogFormProps = {
  initialValue: CustomerContactInput | null;
  onSubmit: (value: CustomerContactInput) => void;
  onCancel: () => void;
};

function CustomerContactDialogForm({
  initialValue,
  onSubmit,
  onCancel,
}: CustomerContactDialogFormProps) {
  const isEditing = initialValue !== null;

  const form = useAppForm({
    defaultValues: initialValue ?? emptyContact,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: customerContactFormSchema,
    },
    onSubmit: ({ value }) => onSubmit(value),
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
      className="flex flex-col gap-5"
    >
      <DialogHeader className="gap-1">
        <DialogTitle className="text-base font-medium">
          {isEditing ? 'Sửa người liên hệ' : 'Thêm người liên hệ'}
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          Thông tin người liên hệ của khách hàng
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <form.AppField name="name">
            {(field) => (
              <field.TextField
                label="Họ và tên"
                required
                placeholder="Nhập họ và tên"
              />
            )}
          </form.AppField>
        </div>

        <form.AppField name="position">
          {(field) => (
            <field.TextField label="Chức vụ" placeholder="Nhập chức vụ" />
          )}
        </form.AppField>

        <form.AppField name="phoneNumber">
          {(field) => (
            <field.TextField
              label="Điện thoại"
              type="tel"
              placeholder="Nhập số điện thoại"
            />
          )}
        </form.AppField>

        <div className="sm:col-span-2">
          <form.AppField name="email">
            {(field) => (
              <field.TextField
                label="Email"
                type="email"
                placeholder="Nhập email"
              />
            )}
          </form.AppField>
        </div>

        <form.AppField name="note">
          {(field) => (
            <field.TextareaField
              label="Ghi chú"
              placeholder="Nhập ghi chú (nếu có)"
              className="sm:col-span-2"
            />
          )}
        </form.AppField>
      </div>

      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Thoát
        </Button>
        <Button type="submit">
          <Check className="size-4" />
          Lưu
        </Button>
      </DialogFooter>
    </form>
  );
}
