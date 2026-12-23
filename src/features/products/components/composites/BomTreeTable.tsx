import { MaximizeSquare, MinimizeSquare } from '@solar-icons/react';
import { ClipboardList } from 'lucide-react';
import { useState } from 'react';

import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { bomTreeColumnCount } from '@/features/products/components/composites/EditableBomLine';
import type { BomTreeEditing } from '@/features/products/components/composites/ProductBomBranch';
import { ProductBomBranch } from '@/features/products/components/composites/ProductBomBranch';
import { AddProductOperationRow } from '@/features/products/components/composites/ProductOperationActions';
import {
  BomLineSummary,
  ExpandToggle,
} from '@/features/products/components/primitives/BomLineSummary';
import { BomTreeCell } from '@/features/products/components/primitives/BomTreeCell';
import type { BomTreeExpansion } from '@/features/products/hooks/bom-tree-expansion';
import { BomTreeExpansionContext } from '@/features/products/hooks/bom-tree-expansion';
import { useProductOperations } from '@/features/products/hooks/use-product-operations';
import type { BomLine } from '@/lib/types/bom-line.type';
import type { Item } from '@/lib/types/item.type';
import type { ProductOperation } from '@/lib/types/operation.type';

type BomTreeTableProps = {
  product: Item;
  bomLines: BomLine[];
  productOperations: ProductOperation[];
  editing: Omit<BomTreeEditing, 'onMoveOperation' | 'onRemoveOperation'> | null;
};

export function BomTreeTable({
  product,
  bomLines,
  productOperations,
  editing,
}: BomTreeTableProps) {
  const { create, isCreating, move, remove } = useProductOperations(
    product.id,
    productOperations,
  );
  const [command, setCommand] = useState<{
    expansion: BomTreeExpansion;
    version: number;
  }>({ expansion: 'default', version: 0 });
  const [isRootOpen, setIsRootOpen] = useState(true);
  const applyExpansion = (expansion: BomTreeExpansion) => {
    setIsRootOpen(true);
    setCommand(({ version }) => ({ expansion, version: version + 1 }));
  };
  const branchEditing = editing && {
    ...editing,
    onMoveOperation: move,
    onRemoveOperation: remove,
  };
  const isEmpty = bomLines.length === 0 && productOperations.length === 0;

  return (
    <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
      <Table aria-label="Cây BOM của sản phẩm">
        <TableHeader className="bg-card [&>tr]:h-12 [&>tr]:hover:bg-card">
          <TableRow>
            <TableHead>
              <div className="flex items-center justify-between gap-3">
                THÀNH PHẦN
                {isEmpty ? null : (
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-xs text-muted-foreground"
                      onClick={() => applyExpansion('expanded')}
                    >
                      <MaximizeSquare className="size-3.5" />
                      Mở tất cả
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-xs text-muted-foreground"
                      onClick={() => applyExpansion('collapsed')}
                    >
                      <MinimizeSquare className="size-3.5" />
                      Thu gọn tất cả
                    </Button>
                  </div>
                )}
              </div>
            </TableHead>
            <TableHead className="w-40 text-right">SỐ LƯỢNG</TableHead>
            <TableHead className="w-14">
              <span className="sr-only">Thao tác</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="h-14 has-aria-expanded:bg-card">
            <BomTreeCell
              trail={[]}
              isOpen={!isEmpty && isRootOpen}
              toggle={
                isEmpty ? undefined : (
                  <ExpandToggle
                    label="thành phẩm"
                    isExpanded={isRootOpen}
                    onToggle={() => setIsRootOpen((value) => !value)}
                  />
                )
              }
            >
              <BomLineSummary
                code={product.code}
                revision={product.revision}
                name={product.name}
                image={product.image}
                kind="finished"
              />
            </BomTreeCell>
            <TableCell className="text-right">
              <span className="inline-block border border-transparent px-2">
                <span className="font-medium text-foreground tabular-nums">
                  1
                </span>{' '}
                <span className="text-muted-foreground">
                  {product.unit.name}
                </span>
              </span>
            </TableCell>
            <TableCell />
          </TableRow>

          {isEmpty ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={bomTreeColumnCount}>
                <TableEmpty
                  icon={ClipboardList}
                  colSpan={bomTreeColumnCount}
                  title="BOM chưa có gì"
                />
              </TableCell>
            </TableRow>
          ) : null}
          {!isEmpty && isRootOpen ? (
            <BomTreeExpansionContext value={command.expansion}>
              <ProductBomBranch
                key={command.version}
                bomLines={bomLines}
                productOperations={productOperations}
                trail={[]}
                editing={branchEditing}
              />
            </BomTreeExpansionContext>
          ) : null}

          {editing ? (
            <AddProductOperationRow onAdd={create} isPending={isCreating} />
          ) : null}
        </TableBody>
      </Table>
    </div>
  );
}
