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
import { createOperation } from '@/features/operations/api/server-functions/create-operation.api';
import type { CreateOperationSchema } from '@/features/operations/schemas/create-operation.schema';
import {
  createOperationFormDefaultValues,
  createOperationSchema,
} from '@/features/operations/schemas/create-operation.schema';
import { useAppForm } from '@/hooks/use-app-form';
import {
  operationStatusLabels,
  operationTypeLabels,
} from '@/lib/types/operation.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const operationStatusOptions = buildOptionsFromLabels(operationStatusLabels);
const operationTypeOptions = buildOptionsFromLabels(operationTypeLabels);

type CreateOperationFormProps = {
  onSuccess: () => void;
  onCancel: () => void;
};

export function CreateOperationForm({
  onSuccess,
  onCancel,
}: CreateOperationFormProps) {
  const queryClient = useQueryClient();
  const createOperationFn = useServerFn(createOperation);

  const { mutateAsync: create, isPending } = useMutation({
    mutationFn: (value: CreateOperationSchema) =>
      createOperationFn({ data: value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['operations'] });
      onSuccess();
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: createOperationFormDefaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createOperationSchema,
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
          Tạo công đoạn
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          Mã, tên, loại và trạng thái của công đoạn
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
        <form.AppField name="code">
          {(field) => (
            <field.TextField
              label="Mã công đoạn"
              required
              placeholder="Nhập mã công đoạn, vd. CAT-LASER"
              disabled={isPending}
            />
          )}
        </form.AppField>

        <form.AppField name="name">
          {(field) => (
            <field.TextField
              label="Tên công đoạn"
              required
              placeholder="Nhập tên công đoạn, vd. Cắt laser"
              disabled={isPending}
            />
          )}
        </form.AppField>

        <form.AppField name="type">
          {(field) => (
            <field.SelectField
              label="Loại công đoạn"
              required
              placeholder="Chọn loại"
              options={operationTypeOptions}
              disabled={isPending}
            />
          )}
        </form.AppField>

        <form.AppField name="status">
          {(field) => (
            <field.SelectField
              label="Trạng thái"
              required
              placeholder="Chọn trạng thái"
              options={operationStatusOptions}
              disabled={isPending}
            />
          )}
        </form.AppField>

        <form.AppField name="note">
          {(field) => (
            <field.TextareaField
              label="Ghi chú"
              placeholder="Nhập ghi chú (nếu có)"
              disabled={isPending}
              className="sm:col-span-2"
            />
          )}
        </form.AppField>
      </div>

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
                  Lưu công đoạn
                </>
              )}
            </Button>
          )}
        </form.Subscribe>
      </DialogFooter>
    </form>
  );
}
