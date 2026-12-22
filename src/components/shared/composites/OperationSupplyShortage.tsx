import { useQuery } from '@tanstack/react-query';
import { ClipboardMinus, TriangleAlert } from 'lucide-react';
import { useDebounceValue } from 'usehooks-ts';

import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { LinkButton } from '@/components/ui/button';
import { operationSupplyStatusQueryOptions } from '@/features/production-jobs/api';
import { decimalFormatter } from '@/lib/currency';
import { InventoryRequisitionType } from '@/lib/types/inventory-requisition.type';
import type { OperationSupplyStatus } from '@/lib/types/supply-status.type';

/** What the operation still misses if it reports `quantity` more (good + NG). */
export function useOperationSupplyStatus(
  jobOperationId: string,
  quantity: number,
) {
  const [debouncedQuantity] = useDebounceValue(quantity, 300);
  const { data } = useQuery(
    operationSupplyStatusQueryOptions(jobOperationId, debouncedQuantity),
  );
  const shortages = data?.shortages ?? [];

  return {
    shortages,
    isBlocked: quantity > 0 && shortages.length > 0,
  };
}

type OperationSupplyShortageProps = {
  jobOperationId: string;
  productionJobId: string;
  quantity: number;
};

export function OperationSupplyShortage({
  jobOperationId,
  productionJobId,
  quantity,
}: OperationSupplyShortageProps) {
  const { shortages, isBlocked } = useOperationSupplyStatus(
    jobOperationId,
    quantity,
  );

  if (!isBlocked) return null;

  return (
    <div role="alert" className="space-y-3">
      <div className="flex items-center gap-2">
        <TriangleAlert className="size-4 shrink-0 text-warning" />
        <p className="font-medium text-sm">Chưa lãnh đủ vật tư</p>
      </div>
      <ul className="max-h-44 space-y-3 overflow-y-auto">
        {shortages.map((shortage) => (
          <SupplyShortageLine key={shortage.itemId} shortage={shortage} />
        ))}
      </ul>
      <div className="flex justify-end empty:hidden">
        <RoutePermissionGate route="/manage/inventory-requisitions/create">
          <LinkButton
            to="/manage/inventory-requisitions/create"
            search={{
              type: InventoryRequisitionType.PRODUCTION,
              productionJobId,
              productionJobOperationId: jobOperationId,
            }}
            size="sm"
            className="text-xs"
          >
            <ClipboardMinus className="size-3.5" />
            Lãnh vật tư cho công đoạn này
          </LinkButton>
        </RoutePermissionGate>
      </div>
    </div>
  );
}

function SupplyShortageLine({
  shortage,
}: {
  shortage: OperationSupplyStatus['shortages'][number];
}) {
  const issuedPercent =
    (shortage.issuedQuantity / shortage.requiredQuantity) * 100;

  return (
    <li className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate text-sm">{shortage.name}</span>
        <span className="shrink-0 font-semibold text-sm text-warning tabular-nums">
          Thiếu {decimalFormatter.format(shortage.missingQuantity)}{' '}
          {shortage.unitName}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-warning"
          style={{ width: `${issuedPercent}%` }}
        />
      </div>
      <p className="text-muted-foreground text-xs tabular-nums">
        Đã lãnh {decimalFormatter.format(shortage.issuedQuantity)} / cần{' '}
        {decimalFormatter.format(shortage.requiredQuantity)} {shortage.unitName}
      </p>
    </li>
  );
}
