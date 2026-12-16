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
import type { PartnerPersonInput } from '@/features/business-partners/schemas/partner-person.schema';
import { partnerPersonFormSchema } from '@/features/business-partners/schemas/partner-person.schema';
import { useAppForm } from '@/hooks/use-app-form';

export const emptyPartnerPerson: PartnerPersonInput = {
  name: '',
  position: '',
  phoneNumber: '',
  email: '',
  note: '',
};

type PartnerPersonDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // `null` = add mode; a person value = edit mode.
  initialValue: PartnerPersonInput | null;
  onSubmit: (value: PartnerPersonInput) => void;
};

export function PartnerPersonDialog({
  open,
  onOpenChange,
  initialValue,
  onSubmit,
}: PartnerPersonDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="shadow-lg ring-0 sm:max-w-lg">
        {/* The dialog unmounts content while closed, so this form re-mounts on each
            open and its state seeds fresh from `initialValue`. */}
        <PartnerPersonDialogForm
          initialValue={initialValue}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

type PartnerPersonDialogFormProps = {
  initialValue: PartnerPersonInput | null;
  onSubmit: (value: PartnerPersonInput) => void;
  onCancel: () => void;
};

function PartnerPersonDialogForm({
  initialValue,
  onSubmit,
  onCancel,
}: PartnerPersonDialogFormProps) {
  const isEditing = initialValue !== null;

  const form = useAppForm({
    defaultValues: initialValue ?? emptyPartnerPerson,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: partnerPersonFormSchema,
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
