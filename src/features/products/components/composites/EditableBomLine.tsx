import type { ReactNode } from 'react';
import { use, useState } from 'react';

import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { TableTextCellInput } from '@/components/shared/primitives/TableTextCellInput';
import { Spinner } from '@/components/ui/spinner';
import { TableCell, TableRow } from '@/components/ui/table';
import { BomLineMenu } from '@/features/products/components/composites/BomLineMenu';
import {
  BomLineSummary,
  ExpandToggle,
} from '@/features/products/components/primitives/BomLineSummary';
import { BomTreeCell } from '@/features/products/components/primitives/BomTreeCell';
import { InlineEditor } from '@/features/products/components/primitives/InlineEditor';
import { BomTreeExpansionContext } from '@/features/products/hooks/bom-tree-expansion';
import type { UseProductBomResult } from '@/features/products/hooks/use-product-bom';
import { factorFormatter } from '@/lib/currency';
import type { BomLine } from '@/lib/types/bom-line.type';
import type { ProductOperation } from '@/lib/types/operation.type';

export const bomTreeColumnCount = 3;

export type BomLineEditing = {
  bom: UseProductBomResult;
  productOperations: ProductOperation[];
  onDelete: (bomLine: BomLine) => void;
};

type EditableBomLineProps = {
  bomLine: BomLine;
  trail: boolean[];
  editing: BomLineEditing | null;
  renderExpanded: () => ReactNode;
};

export function EditableBomLine({
  bomLine,
  trail,
  editing,
  renderExpanded,
}: EditableBomLineProps) {
  const expansion = use(BomTreeExpansionContext);
  const isProduct = bomLine.type === 'FG';
  const canExpand = isProduct && bomLine.hasBom;
  const [isExpanded, setIsExpanded] = useState(
    canExpand && expansion === 'expanded',
  );
  const [isEditingNote, setIsEditingNote] = useState(false);
  const lineEditing = bomLine.productOperationId === null ? null : editing;

  return (
    <>
      <TableRow className="h-14 has-aria-expanded:bg-card">
        <BomTreeCell
          trail={trail}
          isOpen={isExpanded}
          toggle={
            canExpand ? (
              <ExpandToggle
                label="BOM sản phẩm"
                isExpanded={isExpanded}
                onToggle={() => setIsExpanded((value) => !value)}
              />
            ) : undefined
          }
        >
          <BomLineSummary
            code={bomLine.code}
            revision={bomLine.revision}
            name={bomLine.name}
            image={bomLine.image}
            kind={isProduct ? 'product' : 'supply'}
            productId={isProduct ? bomLine.itemId : undefined}
            footer={
              <BomLineNote
                bomLine={bomLine}
                editing={lineEditing}
                isEditing={isEditingNote}
                onEditingChange={setIsEditingNote}
              />
            }
          />
        </BomTreeCell>
        <TableCell className="text-right">
          <BomLineQuantity bomLine={bomLine} editing={lineEditing} />
        </TableCell>
        <TableCell className="text-right">
          {editing ? (
            <BomLineMenu
              bomLine={bomLine}
              productOperations={editing.productOperations}
              onMove={(productOperationId) =>
                editing.bom.updateLine({
                  bomLineId: bomLine.id,
                  productOperationId,
                })
              }
              onEditNote={() => setIsEditingNote(true)}
              onDelete={() => editing.onDelete(bomLine)}
            />
          ) : null}
        </TableCell>
      </TableRow>

      {isExpanded ? renderExpanded() : null}
    </>
  );
}

type BomLineQuantityProps = {
  bomLine: BomLine;
  editing: BomLineEditing | null;
};

function BomLineQuantity({ bomLine, editing }: BomLineQuantityProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const content = (
    <>
      <span className="font-medium text-foreground tabular-nums">
        {factorFormatter.format(bomLine.quantity)}
      </span>{' '}
      <span className="text-muted-foreground">{bomLine.unit.name}</span>
    </>
  );

  if (!editing) {
    return content;
  }

  function save(quantity: number | undefined) {
    setIsEditing(false);
    if (quantity === undefined || quantity <= 0) {
      setError('Số lượng phải lớn hơn 0');
      return;
    }
    if (quantity === bomLine.quantity) return;

    editing?.bom.updateLine({ bomLineId: bomLine.id, quantity });
  }

  if (isEditing) {
    return (
      <InlineEditor onCancel={() => setIsEditing(false)}>
        <NumericCellInput
          aria-label={`Số lượng ${bomLine.name}`}
          value={bomLine.quantity}
          decimalScale={bomLine.type === 'FG' ? 0 : 6}
          onValueChange={save}
          className="ml-auto w-24 text-right"
        />
      </InlineEditor>
    );
  }

  return (
    <>
      <div className="flex items-center justify-end gap-1.5">
        {editing.bom.savingLineId === bomLine.id ? (
          <Spinner className="size-3.5" />
        ) : null}
        <button
          type="button"
          className="cursor-text rounded-md border border-transparent px-2 py-1 hover:border-border hover:bg-card"
          title="Bấm để sửa số lượng"
          onClick={() => {
            setError(null);
            setIsEditing(true);
          }}
        >
          {content}
        </button>
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </>
  );
}

type BomLineNoteProps = {
  bomLine: BomLine;
  editing: BomLineEditing | null;
  isEditing: boolean;
  onEditingChange: (isEditing: boolean) => void;
};

function BomLineNote({
  bomLine,
  editing,
  isEditing,
  onEditingChange,
}: BomLineNoteProps) {
  const note = bomLine.note ?? '';

  function save(nextNote: string) {
    onEditingChange(false);
    if (nextNote.trim() === note) return;

    editing?.bom.updateLine({ bomLineId: bomLine.id, note: nextNote });
  }

  if (editing && isEditing) {
    return (
      <InlineEditor onCancel={() => onEditingChange(false)}>
        <TableTextCellInput
          aria-label={`Ghi chú ${bomLine.name}`}
          value={note}
          onValueChange={save}
          placeholder="Ghi chú (nếu có)..."
          maxLength={1000}
          className="h-7 w-72 max-w-full"
        />
      </InlineEditor>
    );
  }

  if (!note) {
    return null;
  }

  if (!editing) {
    return (
      <p className="truncate text-xs text-muted-foreground italic" title={note}>
        {note}
      </p>
    );
  }

  return (
    <button
      type="button"
      className="block max-w-full cursor-text truncate text-left text-xs text-muted-foreground italic hover:text-foreground"
      title={note}
      onClick={() => onEditingChange(true)}
    >
      {note}
    </button>
  );
}
