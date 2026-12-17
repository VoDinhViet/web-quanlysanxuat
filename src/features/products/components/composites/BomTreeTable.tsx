import { Routing } from '@solar-icons/react';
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { bomTreeColumnCount } from '@/features/products/components/composites/EditableBomLine';
import type { BomTreeEditing } from '@/features/products/components/composites/ProductBomBranch';
import {
  AddLineMenu,
  ProductBomBranch,
} from '@/features/products/components/composites/ProductBomBranch';
import { ProductOperationsPanel } from '@/features/products/components/composites/ProductOperationsPanel';
import {
  BomLevelBadge,
  BomLineSummary,
} from '@/features/products/components/primitives/BomLineSummary';
import type { BomLine } from '@/lib/types/bom-line.type';
import type { Item } from '@/lib/types/item.type';
import type { ProductOperation } from '@/lib/types/operation.type';

type BomTreeTableProps = {
  product: Item;
  bomLines: BomLine[];
  productOperations: ProductOperation[];
  // null when the viewer cannot manage the BOM.
  editing: BomTreeEditing | null;
};

/** The product's BOM tree: node 0 is the product, its steps branch below it and each step holds
 *  the products and supplies used there. */
export function BomTreeTable({
  product,
  bomLines,
  productOperations,
  editing,
}: BomTreeTableProps) {
  const [isEditingOperations, setIsEditingOperations] = useState(false);
  const firstOperationId = productOperations[0]?.id ?? '';
  const isEmpty = bomLines.length === 0 && productOperations.length === 0;

  return (
    <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
      <Table aria-label="Cây BOM của sản phẩm">
        <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
          <TableRow>
            <TableHead className="w-16">STT</TableHead>
            <TableHead className="min-w-72">MÃ BẢN VẼ</TableHead>
            <TableHead className="min-w-44">TÊN BẢN VẼ</TableHead>
            <TableHead className="w-16">CẤP</TableHead>
            <TableHead className="w-24 text-center">SỐ LƯỢNG</TableHead>
            <TableHead className="w-16">ĐVT</TableHead>
            <TableHead className="min-w-28">GHI CHÚ</TableHead>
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
            <TableCell className="max-w-48">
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
              {editing ? (
                <div className="flex justify-end gap-1">
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          type="button"
                          variant={
                            isEditingOperations ? 'secondary' : 'outline'
                          }
                          size="icon-sm"
                          aria-label="Sửa công đoạn"
                          aria-expanded={isEditingOperations}
                          onClick={() =>
                            setIsEditingOperations((value) => !value)
                          }
                        >
                          <Routing className="size-3.5" />
                        </Button>
                      }
                    />
                    <TooltipContent>Sửa công đoạn</TooltipContent>
                  </Tooltip>
                  <AddLineMenu
                    variant="default"
                    onAddProduct={() => editing.onAddProduct(firstOperationId)}
                    onAddSupply={() => editing.onAddSupply(firstOperationId)}
                  />
                </div>
              ) : null}
            </TableCell>
          </TableRow>

          {isEditingOperations ? (
            <TableRow className="bg-muted/5 hover:bg-muted/5">
              <TableCell colSpan={bomTreeColumnCount} className="p-3">
                <ProductOperationsPanel
                  productId={product.id}
                  productOperations={productOperations}
                />
              </TableCell>
            </TableRow>
          ) : null}

          {isEmpty ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={bomTreeColumnCount}>
                <TableEmpty
                  icon={ClipboardList}
                  colSpan={bomTreeColumnCount}
                  title="BOM chưa có gì"
                  description="Thêm công đoạn, rồi thêm sản phẩm hoặc vật tư vào từng công đoạn."
                />
              </TableCell>
            </TableRow>
          ) : (
            <ProductBomBranch
              bomLines={bomLines}
              productOperations={productOperations}
              path="0"
              level={1}
              ancestorGuides={[]}
              editing={editing}
            />
          )}
        </TableBody>
      </Table>
    </div>
  );
}
