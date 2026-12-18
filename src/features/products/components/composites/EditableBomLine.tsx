import {
  CheckCircle,
  CloseCircle,
  Pen,
  TrashBinTrash,
} from '@solar-icons/react';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { TableTextCellInput } from '@/components/shared/primitives/TableTextCellInput';
import { Button } from '@/components/ui/button';
import { TableCell, TableRow } from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  BomLevelBadge,
  BomLineSummary,
  ExpandToggle,
} from '@/features/products/components/primitives/BomLineSummary';
import { BomTreeGuides } from '@/features/products/components/primitives/BomTreeGuides';
import { ProductOperationSelect } from '@/features/products/components/primitives/ProductOperationSelect';
import { SuppliedBySelect } from '@/features/products/components/primitives/SuppliedBySelect';
import type { UseProductBomResult } from '@/features/products/hooks/use-product-bom';
import { factorFormatter } from '@/lib/currency';
import type { BomLine, SuppliedByParty } from '@/lib/types/bom-line.type';
import type { ProductOperation } from '@/lib/types/operation.type';
import { cn } from '@/lib/utils';

// STT, code, name, level, quantity, unit, note, actions.
export const bomTreeColumnCount = 8;

type BomLineDraft = {
  quantity: number | undefined;
  productOperationId: string;
  // null on a product line.
  suppliedBy: SuppliedByParty | null;
  note: string;
};

export type BomLineEditing = {
  bom: UseProductBomResult;
  // The owner product's steps, for moving the line to another step.
  productOperations: ProductOperation[];
  onDelete: (bomLine: BomLine) => void;
};

type EditableBomLineProps = {
  bomLine: BomLine;
  // STT by BOM level, e.g. "2" or "2.1".
  path: string;
  level: number;
  ancestorGuides: boolean[];
  isLast: boolean;
  // null on the read-only lines of a nested product.
  editing: BomLineEditing | null;
  // The nested product's own branch, rendered below while expanded.
  renderExpanded: () => ReactNode;
};

// One BOM line in the tree. A product line expands to its own BOM (read-only); the owner's lines
// edit their step, quantity and note in place.
export function EditableBomLine({
  bomLine,
  path,
  level,
  ancestorGuides,
  isLast,
  editing,
  renderExpanded,
}: EditableBomLineProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [draft, setDraft] = useState<BomLineDraft | null>(null);
  const isProduct = bomLine.type === 'FG';

  return (
    <>
      <TableRow className={cn('h-14', draft && 'bg-primary/5')}>
        <TableCell className="font-mono text-xs font-medium text-muted-foreground">
          {path}
        </TableCell>
        <TableCell>
          <BomLineSummary
            code={bomLine.code}
            revision={bomLine.revision}
            name={bomLine.name}
            image={bomLine.image}
            type={bomLine.type}
            suppliedBy={bomLine.suppliedBy}
            leading={
              <>
                <BomTreeGuides
                  ancestorGuides={ancestorGuides}
                  isLast={isLast}
                />
                <ExpandToggle
                  canExpand={isProduct && bomLine.hasBom}
                  isExpanded={isExpanded}
                  onToggle={() => setIsExpanded((value) => !value)}
                />
              </>
            }
          />
        </TableCell>
        <TableCell className="max-w-40">
          {isProduct ? (
            <Link
              to="/manage/products/$productId"
              params={{ productId: bomLine.itemId }}
              search={{ tab: 'boms' }}
              className="block truncate font-medium text-foreground hover:text-primary hover:underline"
              title="Mở sản phẩm"
            >
              {bomLine.name}
            </Link>
          ) : (
            <span
              className="block truncate font-medium text-foreground"
              title={bomLine.name}
            >
              {bomLine.name}
            </span>
          )}
        </TableCell>
        <TableCell>
          <BomLevelBadge level={level} />
        </TableCell>
        <TableCell className="text-center font-medium text-foreground tabular-nums">
          {factorFormatter.format(bomLine.quantity)}
        </TableCell>
        <TableCell className="font-medium text-muted-foreground">
          {bomLine.unit.name}
        </TableCell>
        <TableCell className="max-w-48">
          <span className="block truncate text-xs text-muted-foreground">
            {bomLine.note || '—'}
          </span>
        </TableCell>
        <TableCell className="text-right">
          {editing ? (
            <div className="flex justify-end gap-1">
              <IconAction
                label="Sửa dòng"
                disabled={draft !== null}
                onClick={() =>
                  setDraft({
                    quantity: bomLine.quantity,
                    productOperationId: bomLine.productOperationId ?? '',
                    // Supplies always get the source select; products never do.
                    suppliedBy: isProduct
                      ? null
                      : (bomLine.suppliedBy ?? 'PURCHASED'),
                    note: bomLine.note ?? '',
                  })
                }
              >
                <Pen className="size-3.5" />
              </IconAction>
              <IconAction
                label="Xoá khỏi BOM"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => editing.onDelete(bomLine)}
              >
                <TrashBinTrash className="size-3.5" />
              </IconAction>
            </div>
          ) : null}
        </TableCell>
      </TableRow>

      {editing && draft ? (
        <BomLineEditor
          bomLine={bomLine}
          draft={draft}
          editing={editing}
          onDraftChange={setDraft}
        />
      ) : null}

      {isExpanded ? renderExpanded() : null}
    </>
  );
}

type BomLineEditorProps = {
  bomLine: BomLine;
  draft: BomLineDraft;
  editing: BomLineEditing;
  onDraftChange: (draft: BomLineDraft | null) => void;
};

function BomLineEditor({
  bomLine,
  draft,
  editing,
  onDraftChange,
}: BomLineEditorProps) {
  const { bom } = editing;
  const canSave =
    draft.productOperationId !== '' &&
    draft.quantity !== undefined &&
    draft.quantity > 0;

  function save() {
    if (draft.quantity === undefined) return;

    bom.updateLine(
      {
        bomLineId: bomLine.id,
        quantity: draft.quantity,
        productOperationId: draft.productOperationId,
        ...(draft.suppliedBy && { suppliedBy: draft.suppliedBy }),
        note: draft.note,
      },
      () => onDraftChange(null),
    );
  }

  return (
    <TableRow className="bg-primary/5 hover:bg-primary/5">
      <TableCell colSpan={bomTreeColumnCount} className="pt-0 pb-3">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <ProductOperationSelect
            aria-label="Công đoạn"
            productOperations={editing.productOperations}
            value={draft.productOperationId}
            onValueChange={(productOperationId) =>
              onDraftChange({ ...draft, productOperationId })
            }
            disabled={bom.isSaving}
            aria-invalid={draft.productOperationId === ''}
            className="w-56"
          />
          {draft.suppliedBy ? (
            <SuppliedBySelect
              aria-label="Nguồn vật tư"
              value={draft.suppliedBy}
              onValueChange={(suppliedBy) =>
                onDraftChange({ ...draft, suppliedBy })
              }
              disabled={bom.isSaving}
              className="w-32"
            />
          ) : null}
          <NumericCellInput
            aria-label="Số lượng"
            value={draft.quantity}
            decimalScale={bomLine.type === 'FG' ? 0 : 6}
            onValueChange={(quantity) => onDraftChange({ ...draft, quantity })}
            disabled={bom.isSaving}
            className="h-9 w-28"
          />
          <TableTextCellInput
            aria-label="Ghi chú"
            value={draft.note}
            onValueChange={(note) => onDraftChange({ ...draft, note })}
            placeholder="Ghi chú (nếu có)..."
            maxLength={1000}
            disabled={bom.isSaving}
            className="h-9 w-72"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-1 text-muted-foreground"
            disabled={bom.isSaving}
            onClick={() => onDraftChange(null)}
          >
            <CloseCircle className="size-3.5" />
            Hủy
          </Button>
          <Button
            type="button"
            size="sm"
            className="gap-1"
            disabled={bom.isSaving || !canSave}
            onClick={save}
          >
            <CheckCircle className="size-3.5" />
            Lưu
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

type IconActionProps = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

function IconAction({
  label,
  onClick,
  disabled,
  className,
  children,
}: IconActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
            className={cn('border-border/60', className)}
          >
            {children}
          </Button>
        }
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
