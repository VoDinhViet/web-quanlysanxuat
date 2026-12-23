import { useRef, useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Input } from '@/components/ui/input';
import { useUpdateProductionJobIssue } from '@/features/production-jobs/api/use-update-production-job-issue';
import { factorFormatter } from '@/lib/currency';
import type { ProductionJobIssue } from '@/lib/types/production-job.type';

type ProductionJobIssueQuantityCellProps = {
  productionJobId: string;
  issue: ProductionJobIssue;
  isEditable: boolean;
};

export function ProductionJobIssueQuantityCell({
  productionJobId,
  issue,
  isEditable,
}: ProductionJobIssueQuantityCellProps) {
  const readOnly = (
    <span className="font-medium text-foreground tabular-nums">
      {factorFormatter.format(issue.requiredQty)}
    </span>
  );

  if (!isEditable) return readOnly;

  return (
    <PermissionGate permission="production:update" fallback={readOnly}>
      <QuantityInput productionJobId={productionJobId} issue={issue} />
    </PermissionGate>
  );
}

type QuantityInputProps = Pick<
  ProductionJobIssueQuantityCellProps,
  'productionJobId' | 'issue'
>;

function QuantityInput({ productionJobId, issue }: QuantityInputProps) {
  const [draft, setDraft] = useState<number | undefined | null>(null);
  const isCancelled = useRef(false);
  const { mutate: save, isPending } = useUpdateProductionJobIssue();

  const commit = () => {
    if (isCancelled.current) {
      isCancelled.current = false;
      return;
    }
    if (draft === null) return;
    const isValid = draft !== undefined && draft > 0;
    if (!isValid || draft === issue.requiredQty) {
      setDraft(null);
      return;
    }

    save(
      { productionJobId, issueId: issue.id, requiredQty: draft },
      { onSettled: () => setDraft(null) },
    );
  };

  return (
    <NumericFormat
      customInput={Input}
      aria-label={`Số lượng cần của ${issue.item.code}`}
      className="h-8 w-24 text-right text-xs tabular-nums"
      value={draft === null ? issue.requiredQty : (draft ?? '')}
      thousandSeparator="."
      decimalSeparator=","
      decimalScale={6}
      allowNegative={false}
      disabled={isPending}
      onValueChange={(values, source) => {
        if (source.source === 'event') setDraft(values.floatValue);
      }}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur();
        if (event.key === 'Escape') {
          isCancelled.current = true;
          setDraft(null);
          event.currentTarget.blur();
        }
      }}
    />
  );
}
