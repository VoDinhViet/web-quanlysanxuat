import type { IconProps } from '@solar-icons/react';
import {
  AddSquare,
  AltArrowDown,
  AltArrowUp,
  DangerTriangle,
  Export,
  Home,
  MenuDots,
  TrashBinTrash,
} from '@solar-icons/react';
import { Trash2 } from 'lucide-react';
import type { ComponentType } from 'react';
import { useState } from 'react';
import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { TableCell, TableRow } from '@/components/ui/table';
import { useGetOperationOptions } from '@/features/operations/api';
import { bomTreeColumnCount } from '@/features/products/components/composites/EditableBomLine';
import { BomTreeGuides } from '@/features/products/components/primitives/BomTreeGuides';
import type { UseProductOperationsResult } from '@/features/products/hooks/use-product-operations';
import type { BomLine } from '@/lib/types/bom-line.type';
import { OperationType, operationTypeLabels } from '@/lib/types/operation.type';

type OperationTypeContent = {
  icon: ComponentType<IconProps>;
  variant: 'info' | 'warning';
};

// Same tones as the job screen's type badge. The backend copies a step's `type` from the
// operation catalog when the step is added, so it is read-only here.
const operationTypeContent: Record<OperationType, OperationTypeContent> = {
  [OperationType.INHOUSE]: {
    icon: Home,
    variant: 'info',
  },
  [OperationType.OUTSOURCE]: {
    icon: Export,
    variant: 'warning',
  },
};

export function OperationTypeBadge({ type }: { type: OperationType }) {
  const { icon: IconComponent, variant } = operationTypeContent[type];
  return (
    <Badge variant={variant}>
      <IconComponent className="size-3" />
      {operationTypeLabels[type]}
    </Badge>
  );
}

type ProductOperationMenuProps = {
  operationName: string;
  // Place of the step in run order.
  index: number;
  count: number;
  // Lines used at this step; a step that still has some cannot be removed.
  bomLines: BomLine[];
  onMove: UseProductOperationsResult['move'];
  onRemove: () => void;
};

/** "⋯" on a step branch: reorder the step, or remove it after a confirmation. */
export function ProductOperationMenu({
  operationName,
  index,
  count,
  bomLines,
  onMove,
  onRemove,
}: ProductOperationMenuProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Thao tác công đoạn"
            >
              <MenuDots className="size-4" />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem
            disabled={index === 0}
            onClick={() => onMove(index, 'up')}
          >
            <AltArrowUp className="size-4" />
            Di chuyển lên
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={index === count - 1}
            onClick={() => onMove(index, 'down')}
          >
            <AltArrowDown className="size-4" />
            Di chuyển xuống
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setIsConfirmOpen(true)}
          >
            <TrashBinTrash className="size-4" />
            Xoá công đoạn
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Trash2 />
            </AlertDialogMedia>
            <AlertDialogTitle>Xoá công đoạn {operationName}?</AlertDialogTitle>
            <AlertDialogDescription>
              Công đoạn sẽ không còn trong quy trình của sản phẩm này. Danh mục
              công đoạn vẫn giữ nguyên.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {bomLines.length > 0 ? (
            <div className="flex gap-2 rounded-lg bg-warning-soft p-3 text-xs text-warning-ink">
              <DangerTriangle className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0 space-y-1">
                <p className="font-medium">
                  Công đoạn còn {bomLines.length} dòng, chưa xoá được.
                </p>
                <p>{bomLines.map((bomLine) => bomLine.name).join(', ')}</p>
                <p>Chuyển các dòng này sang công đoạn khác rồi xoá lại.</p>
              </div>
            </div>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={bomLines.length > 0}
              onClick={() => {
                onRemove();
                setIsConfirmOpen(false);
              }}
            >
              Xoá
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

type AddProductOperationRowProps = {
  onAdd: UseProductOperationsResult['create'];
  isPending: boolean;
};

/** Last row of the BOM tree: "+ Thêm công đoạn", which opens into the step picker in place. */
export function AddProductOperationRow({
  onAdd,
  isPending,
}: AddProductOperationRowProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (isOpen) {
    return (
      <AddProductOperationForm
        onAdd={onAdd}
        isPending={isPending}
        onClose={() => setIsOpen(false)}
      />
    );
  }

  return (
    <TableRow className="h-14 hover:bg-transparent">
      <TableCell />
      <TableCell colSpan={bomTreeColumnCount - 1}>
        <div className="flex items-center gap-2">
          <BomTreeGuides ancestorGuides={[]} isLast />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-1 text-primary hover:text-primary"
            onClick={() => setIsOpen(true)}
          >
            <AddSquare className="size-3.5" />
            Thêm công đoạn
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

type AddProductOperationFormProps = AddProductOperationRowProps & {
  onClose: () => void;
};

// Mounted only while open, so the catalog loads on demand and closing resets everything.
function AddProductOperationForm({
  onAdd,
  isPending,
  onClose,
}: AddProductOperationFormProps) {
  const operationPicker = useGetOperationOptions();
  const [operationId, setOperationId] = useState<string | undefined>();
  const [note, setNote] = useState('');
  const operationType = operationId
    ? operationPicker.typeByOperationId?.get(operationId)
    : undefined;

  function handleAdd() {
    if (!operationId) return;
    onAdd(operationId, note.trim() || undefined, onClose);
  }

  return (
    <TableRow
      className="h-14 bg-primary/5 hover:bg-primary/5"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
    >
      <TableCell />
      <TableCell colSpan={2}>
        <div className="flex items-center gap-2">
          <BomTreeGuides ancestorGuides={[]} isLast />
          <ComboboxField
            value={operationId}
            onValueChange={setOperationId}
            options={operationPicker.options}
            onSearchChange={operationPicker.onSearchChange}
            isPending={operationPicker.isFetching}
            emptyMessage="Không tìm thấy công đoạn"
            placeholder="Chọn công đoạn..."
            className="min-w-56 flex-1"
          />
          {operationType ? <OperationTypeBadge type={operationType} /> : null}
        </div>
      </TableCell>
      <TableCell colSpan={4}>
        <Input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Ghi chú (tuỳ chọn)"
          className="h-9 text-xs"
        />
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Hủy
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!operationId || isPending}
            onClick={handleAdd}
          >
            Thêm
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
