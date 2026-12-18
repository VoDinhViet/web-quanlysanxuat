import { CheckCircle, DangerTriangle, InfoCircle } from '@solar-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { Button } from '@/components/ui/button';
import {
  bomLinesQueryOptions,
  productOperationsQueryOptions,
} from '@/features/products/api/options';
import { AddProductLineDialog } from '@/features/products/components/composites/AddProductLineDialog';
import { BomTreeTable } from '@/features/products/components/composites/BomTreeTable';
import { CreateSupplyDialog } from '@/features/products/components/composites/CreateSupplyDialog';
import { DeleteBomLineDialog } from '@/features/products/components/composites/DeleteBomLineDialog';
import type { BomTreeEditing } from '@/features/products/components/composites/ProductBomBranch';
import { useProductBom } from '@/features/products/hooks/use-product-bom';
import { useHasPermission } from '@/hooks/use-permissions';
import type { BomLine } from '@/lib/types/bom-line.type';
import type { Item } from '@/lib/types/item.type';

type ProductBomTabProps = {
  product: Item;
};

// The product's BOM tree. Each add dialog opens with a step preselected: the step it was opened
// from, or the first step from node 0. `null` means closed.
export function ProductBomTab({ product }: ProductBomTabProps) {
  const canEdit = useHasPermission('items:bom-manage');
  const [supplyOperationId, setSupplyOperationId] = useState<string | null>(
    null,
  );
  const [productOperationId, setProductOperationId] = useState<string | null>(
    null,
  );
  const [deletingBomLine, setDeletingBomLine] = useState<BomLine | null>(null);

  const bomLinesQuery = useQuery(bomLinesQueryOptions(product.id));
  const productOperationsQuery = useQuery(
    productOperationsQueryOptions(product.id),
  );
  const bom = useProductBom(product.id);

  const productOperations = productOperationsQuery.data ?? [];

  if (bomLinesQuery.isPending || productOperationsQuery.isPending) {
    return (
      <div className="px-4 py-5 sm:px-5">
        <TableQueryLoading rows={6} />
      </div>
    );
  }

  if (bomLinesQuery.isError || productOperationsQuery.isError) {
    const queryError = bomLinesQuery.error ?? productOperationsQuery.error;

    return (
      <TableQueryError
        error={queryError?.message ?? ''}
        onRetry={() => {
          void bomLinesQuery.refetch();
          void productOperationsQuery.refetch();
        }}
      />
    );
  }

  const editing: BomTreeEditing | null = canEdit
    ? {
        bom,
        productOperations,
        onDelete: setDeletingBomLine,
        onAddSupply: setSupplyOperationId,
        onAddProduct: setProductOperationId,
      }
    : null;

  return (
    <div className="space-y-3 px-4 py-5 sm:px-5">
      {product.isBomConfirmed ? null : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-warning-soft px-3 py-2.5 text-xs text-warning-ink">
          <p className="flex items-center gap-1.5">
            <DangerTriangle className="size-4 shrink-0" />
            Vật tư của BOM này đang tạm ở công đoạn 1. Rà lại công đoạn từng
            dòng rồi bấm "Xác nhận BOM"; trước đó chưa duyệt được LSX của sản
            phẩm này.
          </p>
          {canEdit ? (
            <Button
              type="button"
              size="sm"
              className="gap-1"
              disabled={bom.isConfirming}
              onClick={bom.confirmBom}
            >
              <CheckCircle className="size-3.5" />
              Xác nhận BOM
            </Button>
          ) : null}
        </div>
      )}

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <InfoCircle className="size-3.5 shrink-0 text-info" />
        Mỗi công đoạn là một nhánh của sản phẩm; nhấn "Thêm" ở dòng công đoạn để
        thêm sản phẩm hoặc vật tư dùng ở bước đó, mũi tên để xem BOM của một sản
        phẩm bên trong.
      </p>

      <BomTreeTable
        product={product}
        bomLines={bomLinesQuery.data}
        productOperations={productOperations}
        editing={editing}
      />

      <CreateSupplyDialog
        open={supplyOperationId !== null}
        onOpenChange={(open) => {
          if (!open) setSupplyOperationId(null);
        }}
        productOperations={productOperations}
        defaultProductOperationId={supplyOperationId ?? ''}
        onSubmit={(values) =>
          bom.createLines(values, () => setSupplyOperationId(null))
        }
        isSaving={bom.isSaving}
      />

      <AddProductLineDialog
        open={productOperationId !== null}
        onOpenChange={(open) => {
          if (!open) setProductOperationId(null);
        }}
        productId={product.id}
        productOperations={productOperations}
        defaultProductOperationId={productOperationId ?? ''}
        onSubmit={(value) =>
          bom.createLines([value], () => setProductOperationId(null))
        }
        isSaving={bom.isSaving}
      />

      <DeleteBomLineDialog
        bomLine={deletingBomLine}
        onOpenChange={(open) => {
          if (!open) setDeletingBomLine(null);
        }}
        onConfirm={() => {
          if (deletingBomLine) {
            bom.deleteLine(deletingBomLine.id, () => setDeletingBomLine(null));
          }
        }}
      />
    </div>
  );
}
