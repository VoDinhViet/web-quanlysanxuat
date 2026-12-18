import { ClipboardList } from 'lucide-react';

import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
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
import {
  AddLineMenu,
  ProductBomBranch,
} from '@/features/products/components/composites/ProductBomBranch';
import { AddProductOperationRow } from '@/features/products/components/composites/ProductOperationActions';
import {
  BomLevelBadge,
  BomLineSummary,
} from '@/features/products/components/primitives/BomLineSummary';
import { useProductOperations } from '@/features/products/hooks/use-product-operations';
import type { BomLine } from '@/lib/types/bom-line.type';
import type { Item } from '@/lib/types/item.type';
import type { ProductOperation } from '@/lib/types/operation.type';

type BomTreeTableProps = {
  product: Item;
  bomLines: BomLine[];
  productOperations: ProductOperation[];
  // null when the viewer cannot manage the BOM. The step actions are added here.
  editing: Omit<BomTreeEditing, 'onMoveOperation' | 'onRemoveOperation'> | null;
};

/** The product's BOM tree: node 0 is the product, its steps branch below it and each step holds
 *  the products and supplies used there. */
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
  const branchEditing = editing && {
    ...editing,
    onMoveOperation: move,
    onRemoveOperation: remove,
  };
  const firstOperation = productOperations[0];
  // An editor sees the add-step row instead, so the empty notice is for viewers only.
  const isEmpty =
    !editing && bomLines.length === 0 && productOperations.length === 0;

  return (
    <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
      <Table aria-label="Cây BOM của sản phẩm">
        <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
          <TableRow>
            <TableHead className="w-16">STT</TableHead>
            <TableHead className="min-w-64">MÃ BẢN VẼ</TableHead>
            <TableHead className="min-w-40">TÊN BẢN VẼ</TableHead>
            <TableHead className="w-16">CẤP</TableHead>
            <TableHead className="w-20 text-center">SỐ LƯỢNG</TableHead>
            <TableHead className="w-16">ĐVT</TableHead>
            <TableHead className="min-w-24">GHI CHÚ</TableHead>
            <TableHead className="w-36 text-right">THAO TÁC</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="h-14 bg-muted/10">
            <TableCell className="font-mono text-sm font-semibold text-foreground">
              0
            </TableCell>
            <TableCell>
              <BomLineSummary
                code={product.code}
                revision={product.revision}
                name={product.name}
                image={product.image}
              />
            </TableCell>
            <TableCell className="max-w-40">
              <span
                className="block truncate font-semibold text-foreground"
                title={product.name}
              >
                {product.name}
              </span>
            </TableCell>
            <TableCell>
              <BomLevelBadge level={0} />
            </TableCell>
            <TableCell className="text-center font-medium text-foreground tabular-nums">
              1
            </TableCell>
            <TableCell className="font-medium text-muted-foreground">
              {product.unit.name}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">
              {productOperations.length > 0
                ? `${productOperations.length} công đoạn`
                : 'Chưa có công đoạn'}
            </TableCell>
            <TableCell className="text-right">
              {/* Lines sit in a step, so a product with no step offers only "Thêm công đoạn". */}
              {editing && firstOperation ? (
                <AddLineMenu
                  variant="default"
                  onAddProduct={() => editing.onAddProduct(firstOperation.id)}
                  onAddSupply={() => editing.onAddSupply(firstOperation.id)}
                />
              ) : null}
            </TableCell>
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
          ) : (
            <ProductBomBranch
              bomLines={bomLines}
              productOperations={productOperations}
              path=""
              level={1}
              ancestorGuides={[]}
              editing={branchEditing}
            />
          )}

          {editing ? (
            <AddProductOperationRow onAdd={create} isPending={isCreating} />
          ) : null}
        </TableBody>
      </Table>
    </div>
  );
}
