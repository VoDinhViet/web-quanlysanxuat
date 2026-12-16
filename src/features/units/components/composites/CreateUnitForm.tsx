import { Diskette } from '@solar-icons/react';
import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { createUnit } from '@/features/units/api/server-functions/create-unit.api';
import { UnitTypeSelect } from '@/features/units/components/primitives/UnitTypeSelect';
import type { CreateUnitSchema } from '@/features/units/schemas/create-unit.schema';
import {
  createUnitFormDefaultValues,
  createUnitSchema,
} from '@/features/units/schemas/create-unit.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { unitStatusLabels } from '@/lib/types/unit.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusOptions = buildOptionsFromLabels(unitStatusLabels);

type CreateUnitFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
};

export function CreateUnitForm({ onSuccess, onCancel }: CreateUnitFormProps) {
  const queryClient = useQueryClient();
  const createUnitFn = useServerFn(createUnit);

  const { mutateAsync: create, isPending } = useMutation({
    mutationFn: (value: CreateUnitSchema) => createUnitFn({ data: value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['units'] });
      onSuccess();
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: createUnitFormDefaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createUnitSchema,
    },
    onSubmit: ({ value }) => create(value).catch(() => undefined),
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
          Thêm đơn vị tính
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          Nhập mã và tên đơn vị tính
        </DialogDescription>
      </DialogHeader>

      <form.AppField name="code">
        {(field) => (
          <field.TextField
            label="Mã đơn vị tính"
            required
            placeholder="Nhập mã đơn vị tính, vd. THUNG"
            disabled={isPending}
          />
        )}
      </form.AppField>

      <form.AppField name="name">
        {(field) => (
          <field.TextField
            label="Tên đơn vị tính"
            required
            placeholder="Nhập tên đơn vị tính, vd. Thùng"
            disabled={isPending}
          />
        )}
      </form.AppField>

      <form.Field name="type">
        {(field) => {
          const isInvalid =
            field.state.meta.isTouched && field.state.meta.errors.length > 0;

          return (
            <Field data-invalid={isInvalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-xs font-medium text-foreground"
              >
                Loại đơn vị <span className="text-destructive">*</span>
              </FieldLabel>
              <UnitTypeSelect
                id={field.name}
                value={field.state.value}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
                disabled={isPending}
                isInvalid={isInvalid}
              />
              <FieldError errors={field.state.meta.errors} />
            </Field>
          );
        }}
      </form.Field>

      <form.AppField name="status">
        {(field) => (
          <field.RadioPillField
            label="Trạng thái"
            required
            options={statusOptions}
            disabled={isPending}
          />
        )}
      </form.AppField>

      <DialogFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onCancel}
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
                  <Diskette />
                  Lưu đơn vị tính
                </>
              )}
            </Button>
          )}
        </form.Subscribe>
      </DialogFooter>
    </form>
  );
}
