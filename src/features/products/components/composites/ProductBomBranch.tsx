import { Settings } from '@solar-icons/react';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { use, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { TableRow } from '@/components/ui/table';
import {
  bomLinesQueryOptions,
  productOperationsQueryOptions,
} from '@/features/products/api/options';
import type { BomLineEditing } from '@/features/products/components/composites/EditableBomLine';
import {
  bomTreeColumnCount,
  EditableBomLine,
} from '@/features/products/components/composites/EditableBomLine';
import {
  OperationTypeBadge,
  ProductOperationMenu,
} from '@/features/products/components/composites/ProductOperationActions';
import { ExpandToggle } from '@/features/products/components/primitives/BomLineSummary';
import { BomTreeCell } from '@/features/products/components/primitives/BomTreeCell';
import { BomTreeExpansionContext } from '@/features/products/hooks/bom-tree-expansion';
import type { UseProductOperationsResult } from '@/features/products/hooks/use-product-operations';
import type { BomLine } from '@/lib/types/bom-line.type';
import type { ProductOperation } from '@/lib/types/operation.type';

const MAX_NESTED_DEPTH = 20;

export type BomTreeEditing = BomLineEditing & {
  onAdd: (productOperationId: string) => void;
  onMoveOperation: UseProductOperationsResult['move'];
  onRemoveOperation: UseProductOperationsResult['remove'];
};

type OperationGroup = {
  stepNumber: number;
  productOperation: ProductOperation | null;
  bomLines: BomLine[];
};

function groupByOperation(
  bomLines: BomLine[],
  productOperations: ProductOperation[],
): OperationGroup[] {
  const operationIds = new Set(productOperations.map(({ id }) => id));
  const unassignedLines = bomLines.filter(
    (bomLine) =>
      bomLine.productOperationId === null ||
      !operationIds.has(bomLine.productOperationId),
  );
  const stepBranches = productOperations.map((productOperation, index) => ({
    productOperation,
    bomLines: bomLines.filter(
      (bomLine) => bomLine.productOperationId === productOperation.id,
    ),
    stepNumber: index + 1,
  }));

  if (unassignedLines.length === 0) return stepBranches;

  return [
    ...stepBranches,
    { productOperation: null, bomLines: unassignedLines, stepNumber: 0 },
  ];
}

type ProductBomBranchProps = {
  bomLines: BomLine[];
  productOperations: ProductOperation[];
  trail: boolean[];
  editing: BomTreeEditing | null;
};

export function ProductBomBranch({
  bomLines,
  productOperations,
  trail,
  editing,
}: ProductBomBranchProps) {
  if (productOperations.length === 0 && !editing) {
    return (
      <BranchLines bomLines={bomLines} parentTrail={trail} editing={editing} />
    );
  }

  const groups = groupByOperation(bomLines, productOperations);

  return groups.map((group, groupIndex) => {
    const { productOperation } = group;
    const groupTrail = [...trail, groupIndex < groups.length - 1];

    return (
      <OperationBranch
        key={productOperation?.id ?? 'unassigned'}
        group={group}
        trail={groupTrail}
        editing={editing}
        operationMenu={
          editing && productOperation ? (
            <ProductOperationMenu
              operationName={productOperation.operation.name}
              index={group.stepNumber - 1}
              count={productOperations.length}
              bomLines={group.bomLines}
              onMove={editing.onMoveOperation}
              onRemove={() => editing.onRemoveOperation(productOperation.id)}
            />
          ) : null
        }
      >
        <BranchLines
          bomLines={group.bomLines}
          parentTrail={groupTrail}
          editing={editing}
        />
      </OperationBranch>
    );
  });
}

type OperationBranchProps = {
  group: OperationGroup;
  trail: boolean[];
  editing: BomTreeEditing | null;
  operationMenu: ReactNode;
  children: ReactNode;
};

function OperationBranch({
  group,
  trail,
  editing,
  operationMenu,
  children,
}: OperationBranchProps) {
  const expansion = use(BomTreeExpansionContext);
  const [isExpanded, setIsExpanded] = useState(expansion !== 'collapsed');
  const { productOperation } = group;
  const hasChildren = group.bomLines.length > 0;
  const operationName =
    productOperation?.operation.name ?? 'Chưa gán công đoạn';

  return (
    <>
      <TableRow className="h-12 border-t border-border bg-card has-aria-expanded:bg-card">
        <BomTreeCell
          trail={trail}
          colSpan={bomTreeColumnCount}
          isOpen={hasChildren && isExpanded}
          toggle={
            hasChildren ? (
              <ExpandToggle
                label={`công đoạn ${operationName}`}
                isExpanded={isExpanded}
                onToggle={() => setIsExpanded((value) => !value)}
              />
            ) : undefined
          }
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Settings className="size-3.5" />
          </span>
          {productOperation ? (
            <>
              <span className="shrink-0 font-mono text-xs font-medium text-primary">
                CĐ{group.stepNumber}
              </span>
              <span className="shrink-0 font-medium text-foreground">
                {operationName}
              </span>
              <OperationTypeBadge type={productOperation.type} />
            </>
          ) : (
            <span className="font-medium text-muted-foreground">
              {operationName}
            </span>
          )}
          <span className="shrink-0 text-xs text-muted-foreground">
            {group.bomLines.length > 0
              ? `${group.bomLines.length} dòng`
              : 'Chưa có dòng nào'}
          </span>
          {productOperation?.note ? (
            <span
              className="max-w-md truncate text-xs text-muted-foreground italic"
              title={productOperation.note}
            >
              {productOperation.note}
            </span>
          ) : null}
          {editing && productOperation ? (
            <div className="ml-auto flex shrink-0 items-center gap-1 pl-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5 bg-card"
                aria-label={`Thêm vào công đoạn ${operationName}`}
                onClick={() => editing.onAdd(productOperation.id)}
              >
                <Plus className="size-3.5" />
                Thêm
              </Button>
              {operationMenu}
            </div>
          ) : null}
        </BomTreeCell>
      </TableRow>
      {isExpanded ? children : null}
    </>
  );
}

type BranchLinesProps = {
  bomLines: BomLine[];
  parentTrail: boolean[];
  editing: BomTreeEditing | null;
};

function BranchLines({ bomLines, parentTrail, editing }: BranchLinesProps) {
  return bomLines.map((bomLine, index) => {
    const trail = [...parentTrail, index < bomLines.length - 1];

    return (
      <EditableBomLine
        key={bomLine.id}
        bomLine={bomLine}
        trail={trail}
        editing={editing}
        renderExpanded={() =>
          trail.length < MAX_NESTED_DEPTH ? (
            <NestedProductBranch productId={bomLine.itemId} trail={trail} />
          ) : null
        }
      />
    );
  });
}

type NestedProductBranchProps = {
  productId: string;
  trail: boolean[];
};

function NestedProductBranch({ productId, trail }: NestedProductBranchProps) {
  const bomLinesQuery = useQuery(bomLinesQueryOptions(productId));
  const productOperationsQuery = useQuery(
    productOperationsQueryOptions(productId),
  );

  if (bomLinesQuery.isPending || productOperationsQuery.isPending) {
    return (
      <TableRow className="h-12 hover:bg-transparent">
        <BomTreeCell trail={[...trail, false]} colSpan={bomTreeColumnCount}>
          <Spinner className="size-4" />
        </BomTreeCell>
      </TableRow>
    );
  }

  if (bomLinesQuery.isError || productOperationsQuery.isError) {
    const queryError = bomLinesQuery.error ?? productOperationsQuery.error;

    return (
      <TableRow className="h-12 hover:bg-transparent">
        <BomTreeCell trail={[...trail, false]} colSpan={bomTreeColumnCount}>
          <span className="text-xs text-destructive">
            {queryError?.message}
          </span>
        </BomTreeCell>
      </TableRow>
    );
  }

  return (
    <ProductBomBranch
      bomLines={bomLinesQuery.data}
      productOperations={productOperationsQuery.data}
      trail={trail}
      editing={null}
    />
  );
}
