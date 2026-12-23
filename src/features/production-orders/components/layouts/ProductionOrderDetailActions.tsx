import { CheckCircle, Diskette } from '@solar-icons/react';
import { Loader2 } from 'lucide-react';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ApproveProductionOrderDialog } from '@/features/production-orders/components/composites/ApproveProductionOrderDialog';
import type { ProductionOrderDetail } from '@/lib/types/production-order.type';
import { ProductionOrderStatus } from '@/lib/types/production-order.type';

type ProductionOrderDetailActionsProps = {
  production: ProductionOrderDetail;
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  onSave: () => void;
};

export function ProductionOrderDetailActions({
  production,
  hasUnsavedChanges,
  isSaving,
  onSave,
}: ProductionOrderDetailActionsProps) {
  const isPending = production.status === ProductionOrderStatus.PENDING;

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      {isPending ? (
        <PermissionGate permission="production:update">
          <Button
            type="button"
            variant="outline"
            disabled={isSaving || !hasUnsavedChanges}
            onClick={onSave}
          >
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Diskette className="size-4" />
            )}
            Lưu thay đổi
          </Button>
        </PermissionGate>
      ) : null}

      {isPending ? (
        <PermissionGate permission="production:approve">
          {hasUnsavedChanges || isSaving ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <span
                    // biome-ignore lint/a11y/noNoninteractiveTabindex: the disabled button takes no focus, so the wrapper carries the tooltip for keyboard users
                    tabIndex={0}
                  >
                    <Button
                      type="button"
                      disabled
                      className="pointer-events-none"
                    >
                      <CheckCircle className="size-4" />
                      Duyệt LSX
                    </Button>
                  </span>
                }
              />
              <TooltipContent>
                Vui lòng lưu thay đổi trước khi duyệt LSX
              </TooltipContent>
            </Tooltip>
          ) : (
            <ApproveProductionOrderDialog
              production={production}
              trigger={
                <Button type="button">
                  <CheckCircle className="size-4" />
                  Duyệt LSX
                </Button>
              }
            />
          )}
        </PermissionGate>
      ) : null}
    </div>
  );
}
