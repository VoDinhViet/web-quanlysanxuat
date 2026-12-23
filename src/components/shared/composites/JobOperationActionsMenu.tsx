import { DangerTriangle, MenuDots } from '@solar-icons/react';
import { useQuery } from '@tanstack/react-query';
import { ClipboardMinus } from 'lucide-react';
import { useState } from 'react';

import { CreateOperationNcrDialog } from '@/components/shared/composites/CreateOperationNcrDialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { currentPermissionsQueryOptions } from '@/features/auth/api';
import { useHasPermission } from '@/hooks/use-permissions';
import { canAccessRoute } from '@/lib/route-permissions';
import { InventoryRequisitionType } from '@/lib/types/inventory-requisition.type';
import type { NcrProductionAction } from '@/lib/types/ncr.type';
import type { JobOperationReportRow } from '@/lib/types/production-job.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';

type JobOperationActionsMenuProps = {
  row: JobOperationReportRow;
  productionJobId: string;
  jobStatus: ProductionJobStatus;
  ncrAction: NcrProductionAction | null;
  canRequestSupplies?: boolean;
};

export function JobOperationActionsMenu({
  row,
  productionJobId,
  jobStatus,
  ncrAction,
  canRequestSupplies = false,
}: JobOperationActionsMenuProps) {
  const [isNcrOpen, setIsNcrOpen] = useState(false);
  const { data: permissions } = useQuery(currentPermissionsQueryOptions);
  const hasNcrPermission = useHasPermission('ncr:create');

  const isRaisable =
    jobStatus === ProductionJobStatus.IN_PROGRESS ||
    jobStatus === ProductionJobStatus.SUSPENDED;
  const canRaiseNcr =
    hasNcrPermission &&
    ncrAction === null &&
    isRaisable &&
    row.bomItem.itemId !== null;
  const hasRejectedQuantity = row.operation.rejectedQuantity > 0;
  const canRequisition =
    canRequestSupplies &&
    canAccessRoute('/manage/inventory-requisitions/create', permissions ?? []);

  if (!canRaiseNcr && !canRequisition) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Thao tác khác"
            >
              <MenuDots className="size-4" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-56">
          {canRequisition && (
            <DropdownMenuLinkItem
              to="/manage/inventory-requisitions/create"
              search={{
                type: InventoryRequisitionType.PRODUCTION,
                productionJobId,
                productionJobOperationId: row.operation.id,
              }}
            >
              <ClipboardMinus className="size-4" />
              Lãnh vật tư
            </DropdownMenuLinkItem>
          )}
          {canRaiseNcr && (
            <DropdownMenuItem
              disabled={!hasRejectedQuantity}
              onClick={() => setIsNcrOpen(true)}
            >
              <DangerTriangle className="size-4" />
              {hasRejectedQuantity ? 'Tạo NCR' : 'Tạo NCR (chưa có SL NG)'}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <CreateOperationNcrDialog
        row={row}
        productionJobId={productionJobId}
        open={isNcrOpen}
        onOpenChange={setIsNcrOpen}
      />
    </>
  );
}
