import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button } from '@/components/ui/button';
import { updateProductionOrderNgAllowance } from '@/features/production-orders/api/server-functions/update-production-order-ng-allowance.api';
import type {
  NgAllowanceMode,
  UpdateProductionOrderNgAllowanceSchema,
} from '@/features/production-orders/schemas/update-production-order-ng-allowance.schema';
import { updateProductionOrderNgAllowanceSchema } from '@/features/production-orders/schemas/update-production-order-ng-allowance.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { decimalFormatter } from '@/lib/currency';
import type { ProductionOrderDetail } from '@/lib/types/production-order.type';
import { ProductionOrderStatus } from '@/lib/types/production-order.type';

const ngAllowanceModeOptions: { value: NgAllowanceMode; label: string }[] = [
  { value: 'NONE', label: 'Không đặt mức' },
  { value: 'PERCENT', label: 'Theo %' },
  { value: 'QUANTITY', label: 'Theo số lượng' },
];

function getNgAllowanceDefaultValues(
  production: ProductionOrderDetail,
): UpdateProductionOrderNgAllowanceSchema {
  if (production.allowedNgPercent !== null) {
    return {
      productionOrderId: production.id,
      mode: 'PERCENT',
      value: production.allowedNgPercent,
    };
  }
  if (production.allowedNgQuantity !== null) {
    return {
      productionOrderId: production.id,
      mode: 'QUANTITY',
      value: production.allowedNgQuantity,
    };
  }

  return { productionOrderId: production.id, mode: 'NONE', value: undefined };
}

function describeNgAllowance(production: ProductionOrderDetail): string {
  if (production.allowedNgPercent !== null) {
    return `${decimalFormatter.format(production.allowedNgPercent)}% SL kế hoạch của mỗi công đoạn`;
  }
  if (production.allowedNgQuantity !== null) {
    return `${decimalFormatter.format(production.allowedNgQuantity)} SL cho mỗi công đoạn`;
  }

  return 'Chưa đặt mức NG cho phép.';
}

type ProductionOrderNgAllowanceCardProps = {
  production: ProductionOrderDetail;
};

// Allowed NG the customer accepts, applied to every operation of every Job of this production
// order. Editable until the order completes; going over it only warns on the operation rows.
export function ProductionOrderNgAllowanceCard({
  production,
}: ProductionOrderNgAllowanceCardProps) {
  const queryClient = useQueryClient();
  const updateNgAllowanceFn = useServerFn(updateProductionOrderNgAllowance);
  const isLocked = production.status === ProductionOrderStatus.COMPLETED;

  const { mutateAsync: updateNgAllowance, isPending } = useMutation({
    mutationFn: (value: UpdateProductionOrderNgAllowanceSchema) =>
      updateNgAllowanceFn({ data: value }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['production-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['production-jobs'] }),
        queryClient.invalidateQueries({ queryKey: ['production-execution'] }),
      ]);
      toast.success('Đã lưu mức NG cho phép');
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: getNgAllowanceDefaultValues(production),
    validationLogic: revalidateLogic(),
    validators: { onDynamic: updateProductionOrderNgAllowanceSchema },
    onSubmit: ({ value }) => updateNgAllowance(value).catch(() => undefined),
  });

  return (
    <section className="overflow-hidden rounded-lg bg-card shadow-card">
      <div className="space-y-4 p-4 sm:p-5">
        <div className="border-b border-border pb-3">
          <h3 className="text-sm font-medium text-foreground sm:text-base">
            Mức NG cho phép
          </h3>
          <p className="text-xs text-muted-foreground">
            Khách chấp nhận tối đa bao nhiêu hàng lỗi; áp cho từng công đoạn của
            mỗi Job. Ví dụ 100 cái, cho phép 10% thì NG tối đa 10 cái và giao
            được 90 cái. Vượt mức chỉ cảnh báo, không chặn báo cáo.
          </p>
        </div>

        <PermissionGate
          permission="production:update"
          fallback={
            <p className="text-sm text-foreground">
              {describeNgAllowance(production)}
            </p>
          }
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              event.stopPropagation();
              if (form.state.isSubmitting) return;
              void form.handleSubmit();
            }}
            noValidate
            className="flex flex-col gap-4"
          >
            <form.AppField name="mode">
              {(field) => (
                <field.RadioPillField
                  label="Cách đặt mức"
                  options={ngAllowanceModeOptions}
                  disabled={isLocked || isPending}
                />
              )}
            </form.AppField>

            <form.Subscribe selector={(state) => ({ mode: state.values.mode })}>
              {({ mode }) =>
                mode === 'NONE' ? null : (
                  <form.AppField name="value">
                    {(field) => (
                      <field.NumberField
                        className="max-w-xs"
                        label={
                          mode === 'PERCENT'
                            ? 'NG cho phép (%)'
                            : 'NG cho phép (SL mỗi công đoạn)'
                        }
                        required
                        placeholder="0"
                        disabled={isLocked || isPending}
                      />
                    )}
                  </form.AppField>
                )
              }
            </form.Subscribe>

            {isLocked ? (
              <p className="text-xs text-muted-foreground">
                LSX đã hoàn thành, không sửa được mức NG cho phép.
              </p>
            ) : (
              <div>
                <Button type="submit" size="sm" disabled={isPending}>
                  {isPending ? 'Đang lưu...' : 'Lưu mức NG'}
                </Button>
              </div>
            )}
          </form>
        </PermissionGate>
      </div>
    </section>
  );
}
