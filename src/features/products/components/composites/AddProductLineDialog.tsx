import { Layers } from '@solar-icons/react';
import { revalidateLogic } from '@tanstack/react-form';

import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { ProductOperationSelect } from '@/features/products/components/primitives/ProductOperationSelect';
import { useBomProductOptions } from '@/features/products/hooks/use-bom-product-options';
import type { CreateBomLineSchema } from '@/features/products/schemas/create-bom-line.schema';
import { createBomLineSchema } from '@/features/products/schemas/create-bom-line.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { ProductOperation } from '@/lib/types/operation.type';

type AddProductLineDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productOperations: ProductOperation[];
  // Preselected step: the group the user added from, or the product's first step.
  defaultProductOperationId: string;
  onSubmit: (value: CreateBomLineSchema) => void;
  isSaving: boolean;
};

export function AddProductLineDialog({
  open,
  onOpenChange,
  ...formProps
}: AddProductLineDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {/* The dialog unmounts its content while closed, so each opening starts a fresh form. */}
        <AddProductLineForm
          {...formProps}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

type AddProductLineFormProps = Omit<
  AddProductLineDialogProps,
  'open' | 'onOpenChange'
> & {
  onCancel: () => void;
};

function AddProductLineForm({
  productId,
  productOperations,
  defaultProductOperationId,
  onSubmit,
  isSaving,
  onCancel,
}: AddProductLineFormProps) {
  const productPicker = useBomProductOptions(productId);

  const defaultValues: CreateBomLineSchema = {
    itemId: '',
    quantity: 1,
    productOperationId: defaultProductOperationId,
    note: '',
  };
  const form = useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: createBomLineSchema },
    onSubmit: ({ value }) => onSubmit(value),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (isSaving) return;
        void form.handleSubmit();
      }}
      noValidate
      className="flex flex-col gap-5"
    >
      <DialogHeader className="gap-1">
        <DialogTitle className="flex items-center gap-2 text-base font-medium">
          <Layers className="size-4 text-primary" />
          Thêm sản phẩm vào BOM
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          Sản phẩm được thêm mang theo BOM và công đoạn của nó vào Job của sản
          phẩm này.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
        <form.Field name="itemId">
          {(field) => (
            <ComboboxField
              id={field.name}
              label="Sản phẩm"
              required
              value={field.state.value || undefined}
              onValueChange={(itemId) => field.handleChange(itemId ?? '')}
              onBlur={field.handleBlur}
              options={productPicker.options}
              onSearchChange={productPicker.onSearchChange}
              isPending={productPicker.isFetching}
              placeholder="Tìm theo mã hoặc tên..."
              emptyMessage="Không tìm thấy sản phẩm"
              isInvalid={
                field.state.meta.isTouched && field.state.meta.errors.length > 0
              }
              errors={field.state.meta.errors}
            />
          )}
        </form.Field>

        <form.AppField name="quantity">
          {(field) => (
            <field.NumberField label="Số lượng" required decimalScale={0} />
          )}
        </form.AppField>
      </div>

      <form.Field name="productOperationId">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && field.state.meta.errors.length > 0;

          return (
            <Field data-invalid={isInvalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-xs font-medium text-foreground"
              >
                Lắp ở công đoạn <span className="text-destructive">*</span>
              </FieldLabel>
              <ProductOperationSelect
                id={field.name}
                productOperations={productOperations}
                value={field.state.value}
                onValueChange={field.handleChange}
                aria-invalid={isInvalid}
              />
              <FieldError errors={field.state.meta.errors} />
            </Field>
          );
        }}
      </form.Field>

      <form.AppField name="note">
        {(field) => (
          <field.TextField label="Ghi chú" placeholder="Ghi chú (nếu có)" />
        )}
      </form.AppField>

      <DialogFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSaving}
        >
          Thoát
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Đang lưu...' : 'Thêm vào BOM'}
        </Button>
      </DialogFooter>
    </form>
  );
}
