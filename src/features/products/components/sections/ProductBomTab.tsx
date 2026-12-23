import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import {
  bomLinesQueryOptions,
  productOperationsQueryOptions,
} from '@/features/products/api/options';
import { AddBomLinesDialog } from '@/features/products/components/composites/AddBomLinesDialog';
import { BomTreeTable } from '@/features/products/components/composites/BomTreeTable';
import { DeleteBomLineDialog } from '@/features/products/components/composites/DeleteBomLineDialog';
import { useProductBom } from '@/features/products/hooks/use-product-bom';
import { useHasPermission } from '@/hooks/use-permissions';
import type { BomLine } from '@/lib/types/bom-line.type';
import type { Item } from '@/lib/types/item.type';

type ProductBomTabProps = {
  product: Item;
};

export function ProductBomTab({ product }: ProductBomTabProps) {
  const canEdit = useHasPermission('items:bom-manage');
  const [addOperationId, setAddOperationId] = useState<string | null>(null);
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

  const editing = canEdit
    ? {
        bom,
        productOperations,
        onDelete: setDeletingBomLine,
        onAdd: setAddOperationId,
      }
    : null;

  return (
    <div className="space-y-3 px-4 py-5 sm:px-5">
      <BomTreeTable
        product={product}
        bomLines={bomLinesQuery.data}
        productOperations={productOperations}
        editing={editing}
      />

      <AddBomLinesDialog
        targetOperationId={addOperationId}
        onClose={() => setAddOperationId(null)}
        productId={product.id}
        productOperations={productOperations}
        bomLines={bomLinesQuery.data}
        onSubmit={bom.createLines}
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
