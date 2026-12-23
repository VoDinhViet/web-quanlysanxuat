import {
  AddSquare,
  AltArrowDown,
  Box,
  Layers,
  Settings,
} from '@solar-icons/react';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { TableCell, TableRow } from '@/components/ui/table';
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
import { BomTreeGuides } from '@/features/products/components/primitives/BomTreeGuides';
import type { UseProductOperationsResult } from '@/features/products/hooks/use-product-operations';
import type { BomLine } from '@/lib/types/bom-line.type';
import type { ProductOperation } from '@/lib/types/operation.type';

const MAX_NESTED_LEVEL = 10;

export type BomTreeEditing = BomLineEditing & {
  onAddSupply: (productOperationId: string) => void;
  onAddProduct: (productOperationId: string) => void;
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

  return unassignedLines.length > 0
    ? [
        ...stepBranches,
        { productOperation: null, bomLines: unassignedLines, stepNumber: 0 },
      ]
    : stepBranches;
}

type ProductBomBranchProps = {
  bomLines: BomLine[];
  productOperations: ProductOperation[];
  path: string;
  level: number;
  ancestorGuides: boolean[];
  editing: BomTreeEditing | null;
};

export function ProductBomBranch({
  bomLines,
  productOperations,
  path,
  level,
  ancestorGuides,
  editing,
}: ProductBomBranchProps) {
  if (productOperations.length === 0 && !editing) {
    return (
      <BranchLines
        bomLines={bomLines}
        path={path}
        level={level}
        ancestorGuides={ancestorGuides}
        editing={editing}
      />
    );
  }

  const groups = groupByOperation(bomLines, productOperations);

  return groups.map((group, groupIndex) => {
    const isLastGroup = groupIndex === groups.length - 1 && !editing;
    const { productOperation } = group;
    const groupPath = path
      ? `${path}.${group.stepNumber}`
      : `${group.stepNumber}`;

    return (
      <OperationBranch
        key={productOperation?.id ?? 'unassigned'}
        group={group}
        ancestorGuides={ancestorGuides}
        isLast={isLastGroup}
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
          path={groupPath}
          level={level}
          ancestorGuides={[...ancestorGuides, !isLastGroup]}
          editing={editing}
        />
      </OperationBranch>
    );
  });
}

type OperationBranchProps = {
  group: OperationGroup;
  ancestorGuides: boolean[];
  isLast: boolean;
  editing: BomTreeEditing | null;
  operationMenu: ReactNode;
  children: ReactNode;
};

function OperationBranch({
  group,
  ancestorGuides,
  isLast,
  editing,
  operationMenu,
  children,
}: OperationBranchProps) {
  const { productOperation } = group;

  return (
    <>
      <TableRow className="h-14 border-t border-border">
        <TableCell className="shadow-[inset_3px_0_0_0_var(--color-primary)]" />
        <TableCell>
          <div className="flex min-w-0 items-center gap-2">
            <BomTreeGuides ancestorGuides={ancestorGuides} isLast={isLast} />
            {productOperation ? (
              <>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Settings className="size-4" />
                </span>
                <span className="shrink-0 font-mono text-xs font-medium text-primary">
                  CĐ{group.stepNumber}
                </span>
                <span className="truncate font-medium text-foreground">
                  {productOperation.operation.name}
                </span>
                <OperationTypeBadge type={productOperation.type} />
              </>
            ) : (
              <span className="font-medium text-muted-foreground">
                Chưa gán công đoạn
              </span>
            )}
            <span className="shrink-0 text-xs text-muted-foreground">
              {group.bomLines.length > 0
                ? `${group.bomLines.length} dòng`
                : 'Chưa có dòng nào'}
            </span>
          </div>
        </TableCell>
        <TableCell colSpan={4} className="max-w-48">
          <span className="block truncate text-xs text-muted-foreground">
            {productOperation?.note ?? ''}
          </span>
        </TableCell>
        <TableCell className="text-right">
          {editing && productOperation ? (
            <div className="flex justify-end gap-1">
              <AddLineMenu
                onAddProduct={() => editing.onAddProduct(productOperation.id)}
                onAddSupply={() => editing.onAddSupply(productOperation.id)}
              />
              {operationMenu}
            </div>
          ) : null}
        </TableCell>
      </TableRow>
      {children}
    </>
  );
}

type BranchLinesProps = {
  bomLines: BomLine[];
  path: string;
  level: number;
  ancestorGuides: boolean[];
  editing: BomTreeEditing | null;
};

function BranchLines({
  bomLines,
  path,
  level,
  ancestorGuides,
  editing,
}: BranchLinesProps) {
  return bomLines.map((bomLine, index) => {
    const linePath = path ? `${path}.${index + 1}` : `${index + 1}`;
    const isLast = index === bomLines.length - 1;

    return (
      <EditableBomLine
        key={bomLine.id}
        bomLine={bomLine}
        path={linePath}
        level={level}
        ancestorGuides={ancestorGuides}
        isLast={isLast}
        editing={editing}
        renderExpanded={() =>
          level < MAX_NESTED_LEVEL ? (
            <NestedProductBranch
              productId={bomLine.itemId}
              path={linePath}
              level={level + 1}
              ancestorGuides={[...ancestorGuides, !isLast]}
            />
          ) : null
        }
      />
    );
  });
}

type NestedProductBranchProps = {
  productId: string;
  path: string;
  level: number;
  ancestorGuides: boolean[];
};

function NestedProductBranch({
  productId,
  path,
  level,
  ancestorGuides,
}: NestedProductBranchProps) {
  const bomLinesQuery = useQuery(bomLinesQueryOptions(productId));
  const productOperationsQuery = useQuery(
    productOperationsQueryOptions(productId),
  );

  if (bomLinesQuery.isPending || productOperationsQuery.isPending) {
    return (
      <TableRow className="h-14 hover:bg-transparent">
        <TableCell />
        <TableCell colSpan={bomTreeColumnCount - 1}>
          <div className="flex items-center gap-2">
            <BomTreeGuides ancestorGuides={ancestorGuides} isLast />
            <Spinner className="size-4" />
          </div>
        </TableCell>
      </TableRow>
    );
  }

  if (bomLinesQuery.isError || productOperationsQuery.isError) {
    const queryError = bomLinesQuery.error ?? productOperationsQuery.error;

    return (
      <TableRow className="hover:bg-transparent">
        <TableCell />
        <TableCell
          colSpan={bomTreeColumnCount - 1}
          className="text-xs text-destructive"
        >
          {queryError?.message}
        </TableCell>
      </TableRow>
    );
  }

  return (
    <ProductBomBranch
      bomLines={bomLinesQuery.data}
      productOperations={productOperationsQuery.data}
      path={path}
      level={level}
      ancestorGuides={ancestorGuides}
      editing={null}
    />
  );
}

type AddLineMenuProps = {
  onAddProduct: () => void;
  onAddSupply: () => void;
  variant?: 'default' | 'outline';
};

export function AddLineMenu({
  onAddProduct,
  onAddSupply,
  variant = 'outline',
}: AddLineMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button type="button" variant={variant} size="sm" className="gap-1">
            <AddSquare className="size-3.5" />
            Thêm
            <AltArrowDown className="size-3 opacity-70" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onClick={onAddProduct}>
          <Layers className="size-4 text-primary" />
          Thêm sản phẩm
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onAddSupply}>
          <Box className="size-4 text-primary" />
          Thêm vật tư
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
