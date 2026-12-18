import { PartnerSuppliedBadge } from '@/components/shared/primitives/PartnerSuppliedBadge';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { SuppliedBySelect } from '@/components/shared/primitives/SuppliedBySelect';
import { useUpdateProductionJobSuppliedBy } from '@/features/production-jobs/api/use-update-production-job-supplied-by';
import type { SuppliedByParty } from '@/lib/types/bom-line.type';

type ProductionJobSuppliedByCellProps = {
  productionJobId: string;
  nodeId: string;
  suppliedBy: SuppliedByParty | null;
};

export function ProductionJobSuppliedByCell({
  productionJobId,
  nodeId,
  suppliedBy,
}: ProductionJobSuppliedByCellProps) {
  const { mutate: save, isPending } = useUpdateProductionJobSuppliedBy();

  return (
    <PermissionGate
      permission="production:update"
      fallback={suppliedBy === 'PARTNER' ? <PartnerSuppliedBadge /> : null}
    >
      <SuppliedBySelect
        aria-label="Nguồn vật tư"
        className="h-7 w-32"
        // A null source counts as purchased, like the backend.
        value={suppliedBy ?? 'PURCHASED'}
        disabled={isPending}
        onValueChange={(nextSuppliedBy) =>
          save({ productionJobId, nodeId, suppliedBy: nextSuppliedBy })
        }
      />
    </PermissionGate>
  );
}
