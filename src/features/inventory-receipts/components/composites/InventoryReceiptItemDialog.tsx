import { revalidateLogic } from '@tanstack/react-form';
import { Check } from 'lucide-react';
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
import { useGetInventoryReceiptItemOptions } from '@/features/inventory-receipts/hooks/use-get-inventory-receipt-item-options';
import type { InventoryReceiptItemFormValue } from '@/features/inventory-receipts/schemas/inventory-receipt-item-form.schema';
import {
  inventoryReceiptItemDefaultValue,
  inventoryReceiptItemFormSchema,
} from '@/features/inventory-receipts/schemas/inventory-receipt-item-form.schema';
import { useAppForm } from '@/hooks/use-app-form';

type InventoryReceiptItemDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValue: InventoryReceiptItemFormValue | null;
  onSubmit: (value: InventoryReceiptItemFormValue) => void;
  itemType: 'SUPPLY' | 'FG';
};

export function InventoryReceiptItemDialog({
  open,
  onOpenChange,
  initialValue,
  onSubmit,
  itemType,
}: InventoryReceiptItemDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="shadow-lg ring-0 sm:max-w-lg">
        <InventoryReceiptItemDialogForm
          initialValue={initialValue}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
          itemType={itemType}
        />
      </DialogContent>
    </Dialog>
  );
}

type InventoryReceiptItemDialogFormProps = {
  initialValue: InventoryReceiptItemFormValue | null;
  onSubmit: (value: InventoryReceiptItemFormValue) => void;
  onCancel: () => void;
  itemType: 'SUPPLY' | 'FG';
};

function InventoryReceiptItemDialogForm({
  initialValue,
  onSubmit,
  onCancel,
  itemType,
}: InventoryReceiptItemDialogFormProps) {
  const isEditing = initialValue !== null;
  const itemNoun = itemType === 'FG' ? 'thành phẩm' : 'vật tư';
  const supply = useGetInventoryReceiptItemOptions(itemType);

  const form = useAppForm({
    defaultValues: initialValue ?? inventoryReceiptItemDefaultValue,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: inventoryReceiptItemFormSchema,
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
          {isEditing ? `Sửa dòng ${itemNoun}` : `Thêm dòng ${itemNoun}`}
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          Thông tin dòng {itemNoun} trong phiếu nhập kho
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <form.Field name="itemId">
            {(field) => (
              <ComboboxField
                id="inventory-receipt-item-supply"
                label={itemType === 'FG' ? 'Thành phẩm' : 'Vật tư'}
                required
                placeholder={`Tìm mã hoặc tên ${itemNoun}...`}
                value={field.state.value || undefined}
                onValueChange={(next) => {
                  field.handleChange(next ?? '');
                  const selected = supply.items.find(
                    (item) => item.id === next,
                  );
                  form.setFieldValue(
                    'itemLabel',
                    selected ? `${selected.code} — ${selected.name}` : '',
                  );
                }}
                onBlur={field.handleBlur}
                isInvalid={
                  field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0
                }
                errors={field.state.meta.errors}
                options={supply.options}
                onSearchChange={supply.onSearchChange}
                isPending={supply.isFetching}
                initialOption={
                  initialValue
                    ? {
                        value: initialValue.itemId,
                        label: initialValue.itemLabel,
                      }
                    : undefined
                }
                emptyMessage={`Không tìm thấy ${itemNoun}`}
              />
            )}
          </form.Field>
        </div>

        <form.AppField name="quantity">
          {(field) => (
            <field.NumberField label="Số lượng" required placeholder="0" />
          )}
        </form.AppField>

        <form.AppField name="unitPrice">
          {(field) => (
            <field.NumberField
              label="Đơn giá"
              placeholder="0"
              decimalScale={2}
            />
          )}
        </form.AppField>

        <div className="sm:col-span-2">
          <form.AppField name="note">
            {(field) => (
              <field.TextareaField
                label="Ghi chú"
                placeholder="Nhập ghi chú (nếu có)"
              />
            )}
          </form.AppField>
        </div>
      </div>

      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit">
          <Check className="size-4" />
          Lưu
        </Button>
      </DialogFooter>
    </form>
  );
}
